#!/usr/bin/env python3
import os
import json
import time
import torch
import torchvision
import pandas as pd
import numpy as np
from PIL import Image
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import Dataset, DataLoader
import torchvision.transforms as transforms

# Define Target Species matching the web catalog
TARGET_SPECIES = [
    "Amanita muscaria", "Boletus edulis", "Cantharellus cibarius", 
    "Pleurotus ostreatus", "Gyromitra esculenta", "Agaricus bisporus", 
    "Coprinus comatus", "Morchella esculenta", "Lentinula edodes", 
    "Amanita phalloides"
]

# Create mapping: Species Name -> Label ID
SPECIES_TO_ID = {name: idx for idx, name in enumerate(TARGET_SPECIES)}
ID_TO_SPECIES = {idx: name for idx, name in enumerate(TARGET_SPECIES)}

class MushroomDataset(Dataset):
    def __init__(self, csv_file, transform=None):
        df = pd.read_csv(csv_file)
        # Filter rows to only keep target species
        self.df = df[df['species'].isin(TARGET_SPECIES)].reset_index(drop=True)
        self.transform = transform
        print(f"Loaded {len(self.df)} samples from {csv_file} matching target species.")

    def __len__(self):
        return len(self.df)

    def __getitem__(self, idx):
        row = self.df.iloc[idx]
        img_path = row['filepath']
        species_name = row['species']
        label = SPECIES_TO_ID[species_name]
        
        try:
            image = Image.open(img_path).convert('RGB')
        except Exception as e:
            # Fallback if image is corrupted: return dummy blank image
            print(f"[Warning] Failed to load {img_path}: {e}")
            image = Image.new('RGB', (224, 224), color=(0, 0, 0))
            
        if self.transform:
            image = self.transform(image)
            
        return image, label

def main():
    print("=======================================================")
    print("Starting MobileNet V3-Small Mushroom Species Trainer")
    print("=======================================================")
    
    # Create directories if they don't exist
    os.makedirs('raspi', exist_ok=True)
    
    # Save target labels
    labels_path = 'raspi/labels.json'
    # Format labels matching labels.json pattern (underscores instead of spaces)
    formatted_labels = [name.replace(' ', '_') for name in TARGET_SPECIES]
    with open(labels_path, 'w') as f:
        json.dump(formatted_labels, f, indent=2)
    print(f"[Setup] Target labels written to {labels_path}")

    # Set up GPU if available
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"[Device] Using computation device: {device}")

    # Transforms (following ML Best Practices)
    train_transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.RandomHorizontalFlip(),
        transforms.RandomRotation(15),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])
    
    val_transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])

    # Datasets
    train_dataset = MushroomDataset('processed/train.csv', transform=train_transform)
    val_dataset = MushroomDataset('processed/val.csv', transform=val_transform)
    test_dataset = MushroomDataset('processed/test.csv', transform=val_transform)

    # DataLoaders
    train_loader = DataLoader(train_dataset, batch_size=16, shuffle=True, drop_last=True)
    val_loader = DataLoader(val_dataset, batch_size=8, shuffle=False)
    test_loader = DataLoader(test_dataset, batch_size=8, shuffle=False)

    # Initialize Pre-trained MobileNet V3-Small
    print("[Model] Loading pre-trained MobileNet V3-Small...")
    model = torchvision.models.mobilenet_v3_small(weights=torchvision.models.MobileNet_V3_Small_Weights.DEFAULT)
    
    # Replace final linear layer for 10 target classes
    num_features = model.classifier[3].in_features
    model.classifier[3] = nn.Linear(num_features, 10)
    model = model.to(device)

    # Loss and Optimizer
    criterion = nn.CrossEntropyLoss()
    optimizer = optim.Adam(model.parameters(), lr=1e-4)

    # Training Loop
    epochs = 10
    print(f"[Training] Training for {epochs} epochs...")
    
    for epoch in range(epochs):
        model.train()
        running_loss = 0.0
        correct = 0
        total = 0
        
        start_time = time.time()
        for images, labels in train_loader:
            images, labels = images.to(device), labels.to(device)
            
            optimizer.zero_grad()
            outputs = model(images)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()
            
            running_loss += loss.item() * images.size(0)
            _, predicted = outputs.max(1)
            total += labels.size(0)
            correct += predicted.eq(labels).sum().item()
            
        epoch_loss = running_loss / total
        epoch_acc = (correct / total) * 100
        
        # Validation phase
        model.eval()
        val_loss = 0.0
        val_correct = 0
        val_total = 0
        with torch.no_grad():
            for images, labels in val_loader:
                images, labels = images.to(device), labels.to(device)
                outputs = model(images)
                loss = criterion(outputs, labels)
                val_loss += loss.item() * images.size(0)
                _, predicted = outputs.max(1)
                val_total += labels.size(0)
                val_correct += predicted.eq(labels).sum().item()
                
        val_epoch_loss = val_loss / val_total
        val_epoch_acc = (val_correct / val_total) * 100
        
        elapsed = time.time() - start_time
        print(f"Epoch {epoch+1:02d}/{epochs:02d} | Train Loss: {epoch_loss:.4f} | Train Acc: {epoch_acc:.1f}% | "
              f"Val Loss: {val_epoch_loss:.4f} | Val Acc: {val_epoch_acc:.1f}% | Time: {elapsed:.1f}s")

    # Evaluate on Test Set
    model.eval()
    test_correct = 0
    test_total = 0
    with torch.no_grad():
        for images, labels in test_loader:
            images, labels = images.to(device), labels.to(device)
            outputs = model(images)
            _, predicted = outputs.max(1)
            test_total += labels.size(0)
            test_correct += predicted.eq(labels).sum().item()
            
    test_acc = (test_correct / test_total) * 100
    print(f"\n[Test Evaluation] Finished! Accuracy on Test Set: {test_acc:.2f}%")

    # Save model weights (.pt checkpoint)
    pt_path = 'raspi/mobilenet_v3_small.pt'
    torch.save(model.state_dict(), pt_path)
    print(f"[Model Save] PyTorch checkpoint saved to {pt_path}")

    # Export model to ONNX
    onnx_path = 'raspi/mobilenet_v3_small.onnx'
    dummy_input = torch.randn(1, 3, 224, 224, device=device)
    model.eval()
    
    # Exporting
    torch.onnx.export(
        model, 
        dummy_input, 
        onnx_path, 
        input_names=["input"], 
        output_names=["output"],
        dynamic_axes={"input": {0: "batch_size"}, "output": {0: "batch_size"}}
    )
    print(f"[Model Save] ONNX file exported to {onnx_path}")
    
    # Let's perform a sanity check Grad-CAM test
    gradcam_check(model, test_dataset, device)

def gradcam_check(model, dataset, device):
    """Simple check to verify Grad-CAM computation works and produces outputs."""
    try:
        import cv2
        print("\n[Grad-CAM] Running verification check...")
        
        # Take first sample
        img_tensor, label = dataset[0]
        x = img_tensor.unsqueeze(0).to(device)
        
        # Target layer is features[-1][0] (last conv layer of MobileNet v3 small)
        target_layer = model.features[-1][0]
        
        activations = None
        gradients = None
        
        def save_activation(module, input, output):
            nonlocal activations
            activations = output
            
        def save_gradient(module, grad_input, grad_output):
            nonlocal gradients
            gradients = grad_output[0]
            
        h_a = target_layer.register_forward_hook(save_activation)
        h_g = target_layer.register_full_backward_hook(save_gradient)
        
        model.eval()
        logits = model(x)
        
        class_idx = torch.argmax(logits, dim=1).item()
        
        model.zero_grad()
        loss = logits[0, class_idx]
        loss.backward()
        
        # Compute CAM
        grads = gradients.cpu().data.numpy()[0]
        acts = activations.cpu().data.numpy()[0]
        
        weights = np.mean(grads, axis=(1, 2))
        cam = np.zeros(acts.shape[1:], dtype=np.float32)
        
        for i, w in enumerate(weights):
            cam += w * acts[i]
            
        cam = np.maximum(cam, 0) # ReLU
        cam = cv2.resize(cam, (224, 224))
        cam = cam - np.min(cam)
        cam = cam / (np.max(cam) + 1e-8)
        
        # Release hooks
        h_a.remove()
        h_g.remove()
        
        print(f"[Grad-CAM] Successfully computed activation map. Max value: {np.max(cam):.4f}")
        print("=======================================================")
        print("Training pipeline validation completed successfully!")
        print("=======================================================")
        
    except Exception as e:
        print(f"[Warning] Grad-CAM verification hook failed: {e}")

if __name__ == "__main__":
    main()
