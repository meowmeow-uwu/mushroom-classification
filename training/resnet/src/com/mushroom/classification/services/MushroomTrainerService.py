import json
from pathlib import Path
import time
from typing import Dict, Any, Optional
import numpy as np
import torch
import torch.nn as nn
from torch.optim import AdamW
from torch.optim.lr_scheduler import CosineAnnealingLR
from tqdm import tqdm

from com.mushroom.classification.core.domain.TrainingConfig import TrainingConfig
from com.mushroom.classification.core.domain.EvaluationResult import EvaluationResult
from com.mushroom.classification.core.interfaces.ITrainer import ITrainer
from com.mushroom.classification.core.interfaces.IModelFactory import IModelFactory
from com.mushroom.classification.data.DataLoaderFactory import DataLoaderFactory
from com.mushroom.classification.models.MushroomModelFactory import MushroomModelFactory
from com.mushroom.classification.metrics.MetricCalculator import MetricCalculator
from com.mushroom.classification.util.EarlyStopping import EarlyStopping
from com.mushroom.classification.util.SeedManager import SeedManager
from com.mushroom.classification.util.Plotter import Plotter


class MushroomTrainerService(ITrainer):
    """
    Service executing model training, validation loop, and checkpointing.
    Implements ITrainer (DIP compliant via Constructor Injection).
    """

    def __init__(
        self,
        model_factory: Optional[IModelFactory] = None,
        data_loader_factory: Optional[DataLoaderFactory] = None,
    ) -> None:
        self._model_factory = model_factory or MushroomModelFactory()
        self._data_loader_factory = data_loader_factory or DataLoaderFactory()

    def _load_class_weights(self, data_dir: Path, device: torch.device) -> Optional[torch.Tensor]:
        meta_path = data_dir / "metadata.json"
        if not meta_path.exists():
            return None

        with open(meta_path, "r", encoding="utf-8") as f:
            meta = json.load(f)

        weights = meta.get("class_weights_from_train", {})
        if "0" in weights and "1" in weights:
            w0, w1 = float(weights["0"]), float(weights["1"])
            return torch.tensor([w0, w1], dtype=torch.float32, device=device)
        return None

    def _train_epoch(
        self,
        model: nn.Module,
        dataloader: torch.utils.data.DataLoader,
        criterion: nn.Module,
        optimizer: torch.optim.Optimizer,
        device: torch.device,
    ) -> tuple[float, float]:
        model.train()
        total_loss = 0.0
        all_preds, all_labels = [], []

        for batch in tqdm(dataloader, desc="Training", leave=False):
            images = batch["image"].to(device)
            labels = batch["label"].to(device)

            optimizer.zero_grad()
            outputs = model(images)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()

            total_loss += loss.item() * images.size(0)
            preds = torch.argmax(outputs, dim=1)
            all_preds.extend(preds.cpu().numpy())
            all_labels.extend(labels.cpu().numpy())

        epoch_loss = total_loss / len(dataloader.dataset)
        acc = float((np.array(all_preds) == np.array(all_labels)).mean())
        return epoch_loss, acc

    @torch.no_grad()
    def _evaluate_epoch(
        self,
        model: nn.Module,
        dataloader: torch.utils.data.DataLoader,
        criterion: nn.Module,
        device: torch.device,
    ) -> EvaluationResult:
        model.eval()
        total_loss = 0.0
        all_preds, all_labels, all_probs = [], [], []

        for batch in dataloader:
            images = batch["image"].to(device)
            labels = batch["label"].to(device)

            outputs = model(images)
            loss = criterion(outputs, labels)

            total_loss += loss.item() * images.size(0)
            probs = torch.softmax(outputs, dim=1)
            preds = torch.argmax(outputs, dim=1)

            all_preds.extend(preds.cpu().numpy())
            all_labels.extend(labels.cpu().numpy())
            all_probs.extend(probs.cpu().numpy())

        epoch_loss = total_loss / len(dataloader.dataset)
        res = MetricCalculator.calculate(
            y_true=np.array(all_labels),
            y_pred=np.array(all_preds),
            y_prob=np.array(all_probs),
            loss=epoch_loss,
        )
        return res

    def train(self, config: TrainingConfig) -> Dict[str, Any]:
        SeedManager.set_seed(config.seed)
        output_dir = Path(config.output_dir)
        output_dir.mkdir(parents=True, exist_ok=True)

        device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        print(f"--> [MushroomTrainerService] Device: {device} | Model: {config.model_name}")

        train_loader, val_loader, test_loader = self._data_loader_factory.create_data_loaders(config)
        class_weights = self._load_class_weights(Path(config.data_dir), device)

        if class_weights is not None:
            print(f"--> Using class weights: {class_weights.tolist()}")
            criterion = nn.CrossEntropyLoss(weight=class_weights)
        else:
            criterion = nn.CrossEntropyLoss()

        model = self._model_factory.create_model(
            architecture=config.model_name,
            num_classes=config.num_classes,
            pretrained=True,
            dropout_rate=config.dropout_rate,
        ).to(device)

        optimizer = AdamW(model.parameters(), lr=config.lr, weight_decay=config.weight_decay)
        scheduler = CosineAnnealingLR(optimizer, T_max=config.epochs, eta_min=1e-6)

        checkpoint_path = output_dir / "best_model.pth"
        early_stopping = EarlyStopping(
            patience=config.patience,
            mode="max",
            checkpoint_path=checkpoint_path,
        )

        history: Dict[str, list] = {
            "train_loss": [],
            "train_acc": [],
            "val_loss": [],
            "val_accuracy": [],
            "val_f1": [],
            "val_recall": [],
        }

        best_val_f1 = 0.0
        start_time = time.time()

        for epoch in range(1, config.epochs + 1):
            tr_loss, tr_acc = self._train_epoch(model, train_loader, criterion, optimizer, device)
            val_res = self._evaluate_epoch(model, val_loader, criterion, device)
            scheduler.step()

            history["train_loss"].append(tr_loss)
            history["train_acc"].append(tr_acc)
            history["val_loss"].append(val_res.loss)
            history["val_accuracy"].append(val_res.accuracy)
            history["val_f1"].append(val_res.poisonous_f1)
            history["val_recall"].append(val_res.poisonous_recall)

            print(
                f"Epoch {epoch:02d}/{config.epochs:02d} | "
                f"Train Loss: {tr_loss:.4f} Acc: {tr_acc:.4f} | "
                f"Val Loss: {val_res.loss:.4f} Acc: {val_res.accuracy:.4f} F1: {val_res.poisonous_f1:.4f}"
            )

            if early_stopping(val_res.poisonous_f1, model):
                print(f"--> Early stopping triggered at epoch {epoch}")
                break

            if val_res.poisonous_f1 > best_val_f1:
                best_val_f1 = val_res.poisonous_f1

        Plotter.plot_training_history(history, output_dir)
        with open(output_dir / "history.json", "w", encoding="utf-8") as f:
            json.dump(history, f, indent=2)

        # Final Test Set Evaluation
        print("\n--> Evaluating Best Model on Test Set...")
        model.load_state_dict(torch.load(checkpoint_path, map_location=device))
        test_res = self._evaluate_epoch(model, test_loader, criterion, device)

        with open(output_dir / "test_results.json", "w", encoding="utf-8") as f:
            json.dump(test_res.to_dict(), f, indent=2)

        total_time = time.time() - start_time
        print(f"--> Training completed in {total_time/60:.2f} mins. Best Val F1: {best_val_f1:.4f}")
        return {"history": history, "test_metrics": test_res.to_dict()}
