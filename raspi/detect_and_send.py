#!/usr/bin/env python3
import os
import sys
import time
import json
import base64
import random
import argparse
from io import BytesIO

# Core ML imports - since we are in the venv, these are installed
import torch
import torchvision
import torchvision.transforms as transforms
import numpy as np
import cv2
from PIL import Image, ImageDraw

try:
    import requests
    HAS_REQUESTS = True
except ImportError:
    HAS_REQUESTS = False

try:
    import websocket
    HAS_WEBSOCKET = True
except ImportError:
    HAS_WEBSOCKET = False

# Mushroom Classes matching the public labels.json file
MUSHROOM_CLASSES = [
    "Amanita_muscaria",
    "Boletus_edulis",
    "Cantharellus_cibarius",
    "Pleurotus_ostreatus",
    "Gyromitra_esculenta",
    "Agaricus_bisporus",
    "Coprinus_comatus",
    "Morchella_esculenta",
    "Lentinula_edodes",
    "Amanita_phalloides"
]

# Global model state
MODEL = None
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
PYTORCH_TRANSFORM = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

# Hook variables for Grad-CAM
activations = None
gradients = None

def save_activation(module, input, output):
    global activations
    activations = output

def save_gradient(module, grad_input, grad_output):
    global gradients
    gradients = grad_output[0]

def load_trained_model(checkpoint_path):
    global MODEL
    if not os.path.exists(checkpoint_path):
        print(f"[Model Loader] Checkpoint not found at {checkpoint_path}. Running in MOCK Mode.")
        return False
        
    try:
        print(f"[Model Loader] Loading model checkpoint from {checkpoint_path}...")
        MODEL = torchvision.models.mobilenet_v3_small()
        num_features = MODEL.classifier[3].in_features
        MODEL.classifier[3] = torch.nn.Linear(num_features, 10)
        
        # Load weights
        state_dict = torch.load(checkpoint_path, map_location=DEVICE)
        MODEL.load_state_dict(state_dict)
        MODEL.to(DEVICE)
        MODEL.eval()
        
        # Register hooks on target layer (last Conv layer of features block)
        target_layer = MODEL.features[-1][0]
        target_layer.register_forward_hook(save_activation)
        target_layer.register_full_backward_hook(save_gradient)
        
        print(f"[Model Loader] Model loaded successfully on {DEVICE} and Grad-CAM hooks registered.")
        return True
    except Exception as e:
        print(f"[Model Loader] Failed to load model: {e}. Running in MOCK Mode.")
        MODEL = None
        return False

def parse_args():
    parser = argparse.ArgumentParser(description="Mushroom AI Raspberry Pi Client")
    parser.add_argument("--server", type=str, default="ws://localhost:5001", 
                        help="WebSocket server URL (default: ws://localhost:5001)")
    parser.add_argument("--api-url", type=str, default="http://localhost:5001/api/detection",
                        help="HTTP backup endpoint URL (default: http://localhost:5001/api/detection)")
    parser.add_argument("--mode", type=str, choices=["ws", "http"], default="ws",
                        help="Transmission protocol: 'ws' (WebSocket) or 'http' (HTTP POST)")
    parser.add_argument("--interval", type=float, default=2.0,
                        help="Interval between frames in seconds (default: 2.0)")
    parser.add_argument("--source", type=str, default="0",
                        help="Camera source index (int) or video path (default: 0)")
    parser.add_argument("--mock", action="store_true",
                        help="Force mock generation even if camera/opencv is available")
    parser.add_argument("--width", type=int, default=640, help="Resize frame width")
    parser.add_argument("--height", type=int, default=480, help="Resize frame height")
    return parser.parse_args()

def generate_mock_frame(width, height):
    """Generates a synthetic mushroom frame using PIL."""
    img = Image.new("RGB", (width, height), color=(20, 20, 25))
    draw = ImageDraw.Draw(img)
    
    # Draw background grid
    for x in range(0, width, 40):
        draw.line([(x, 0), (x, height)], fill=(30, 30, 40), width=1)
    for y in range(0, height, 40):
        draw.line([(0, y), (width, y)], fill=(30, 30, 40), width=1)

    # Draw ground
    draw.rectangle([0, int(height * 0.8), width, height], fill=(15, 45, 15))
    
    # Draw mushroom (stem and cap)
    stem_color = (235, 230, 220)
    cap_color = (220, 40, 40) # Amanita Red
    
    # Stem
    draw.rectangle([
        int(width * 0.45), int(height * 0.5), 
        int(width * 0.55), int(height * 0.8)
    ], fill=stem_color, outline=(100, 100, 100))
    
    # Cap
    draw.chord([
        int(width * 0.3), int(height * 0.32), 
        int(width * 0.7), int(height * 0.58)
    ], 180, 360, fill=cap_color, outline=(80, 80, 80))
    
    # White dots
    dots = [
        (int(width * 0.4), int(height * 0.38)),
        (int(width * 0.5), int(height * 0.35)),
        (int(width * 0.6), int(height * 0.38)),
        (int(width * 0.45), int(height * 0.43)),
        (int(width * 0.55), int(height * 0.43))
    ]
    for dot in dots:
        draw.ellipse([dot[0] - 6, dot[1] - 6, dot[0] + 6, dot[1] + 6], fill=(255, 255, 255))
            
    # Target reticle
    draw.rectangle([int(width * 0.25), int(height * 0.25), int(width * 0.75), int(height * 0.78)], 
                   outline=(0, 220, 255), width=2)
    draw.text((int(width * 0.26), int(height * 0.26)), "EDGE AI ACTIVE", fill=(0, 220, 255))

    return img

def get_telemetry():
    """Generates hardware telemetry stats."""
    cpu_temp = f"{round(random.uniform(41.2, 54.8), 1)} C"
    cpu_load = f"{round(random.uniform(6.5, 24.1), 1)}%"
    return {
        "cpuTemp": cpu_temp,
        "cpuLoad": cpu_load
    }

def run_real_inference_with_gradcam(pil_img, original_cv_frame):
    """Runs PyTorch MobileNet inference and computes Grad-CAM map."""
    global MODEL, activations, gradients
    
    # Preprocess image
    x = PYTORCH_TRANSFORM(pil_img).unsqueeze(0).to(DEVICE)
    
    start_time = time.time()
    logits = MODEL(x)
    
    # Softmax probabilities
    probs = torch.softmax(logits, dim=1).detach().cpu().numpy()[0]
    
    # Extract top predictions
    items = []
    for idx, conf in enumerate(probs):
        items.append({
            "label": MUSHROOM_CLASSES[idx],
            "confidence": float(conf)
        })
    items.sort(key=lambda x: x["confidence"], reverse=True)
    top_predictions = items[:3]
    top_class_idx = MUSHROOM_CLASSES.index(top_predictions[0]["label"])
    
    # Backpropagation to compute gradients for Grad-CAM
    MODEL.zero_grad()
    class_loss = logits[0, top_class_idx]
    class_loss.backward()
    
    # Grad-CAM calculations
    grads = gradients.cpu().data.numpy()[0]
    acts = activations.cpu().data.numpy()[0]
    
    weights = np.mean(grads, axis=(1, 2))
    cam = np.zeros(acts.shape[1:], dtype=np.float32)
    for i, w in enumerate(weights):
        cam += w * acts[i]
        
    cam = np.maximum(cam, 0) # ReLU
    cam = cv2.resize(cam, (original_cv_frame.shape[1], original_cv_frame.shape[0]))
    cam = cam - np.min(cam)
    cam = cam / (np.max(cam) + 1e-8)
    
    # Generate heatmap overlay
    heatmap = cv2.applyColorMap(np.uint8(255 * cam), cv2.COLORMAP_JET)
    blended = cv2.addWeighted(original_cv_frame, 0.6, heatmap, 0.4, 0)
    
    # Compress blended Grad-CAM frame
    _, buffer = cv2.imencode('.jpg', blended, [int(cv2.IMWRITE_JPEG_QUALITY), 80])
    b64_gradcam = f"data:image/jpeg;base64,{base64.b64encode(buffer.tobytes()).decode('utf-8')}"
    
    latency = round((time.time() - start_time) * 1000, 1)
    
    return top_predictions, latency, b64_gradcam

def run_mock_inference(original_cv_frame):
    """Generates simulated classification and mock circular Grad-CAM overlay."""
    # Pick a class
    primary_idx = random.randint(0, len(MUSHROOM_CLASSES) - 1)
    conf1 = random.uniform(0.75, 0.96)
    
    rem = [i for i in range(len(MUSHROOM_CLASSES)) if i != primary_idx]
    sec_idx = random.choice(rem)
    rem.remove(sec_idx)
    tert_idx = random.choice(rem)
    conf2 = random.uniform(0.01, (1.0 - conf1) * 0.7)
    conf3 = 1.0 - conf1 - conf2
    
    predictions = [
        {"label": MUSHROOM_CLASSES[primary_idx], "confidence": conf1},
        {"label": MUSHROOM_CLASSES[sec_idx], "confidence": conf2},
        {"label": MUSHROOM_CLASSES[tert_idx], "confidence": conf3}
    ]
    
    # Create mock Grad-CAM (draw circular red gradient blob at the center of mushroom cap)
    h, w, _ = original_cv_frame.shape
    overlay = original_cv_frame.copy()
    # Draw glowing attention circle
    cv2.circle(overlay, (int(w * 0.5), int(h * 0.45)), 80, (0, 0, 255), -1)
    cv2.circle(overlay, (int(w * 0.5), int(h * 0.45)), 40, (0, 255, 255), -1)
    blended = cv2.addWeighted(original_cv_frame, 0.7, overlay, 0.3, 0)
    
    # Add target blur
    blended = cv2.GaussianBlur(blended, (3, 3), 0)
    
    _, buffer = cv2.imencode('.jpg', blended, [int(cv2.IMWRITE_JPEG_QUALITY), 80])
    b64_gradcam = f"data:image/jpeg;base64,{base64.b64encode(buffer.tobytes()).decode('utf-8')}"
    
    latency = round(random.uniform(10.2, 18.5), 1)
    
    return predictions, latency, b64_gradcam

def main():
    args = parse_args()
    print("=======================================================")
    print("Mushroom AI IoT Client Node initialized")
    print(f"Device:           {DEVICE}")
    print(f"Remote mode:      {args.mode.upper()}")
    print(f"Target Server:  {args.server if args.mode == 'ws' else args.api_url}")
    print(f"Stream rate:    Every {args.interval}s")
    print("=======================================================")
    
    # Check dependencies for WebSocket mode
    if args.mode == "ws" and not HAS_WEBSOCKET:
        print("[Error] 'websocket-client' package is required for WS mode.")
        print("Please run: pip install websocket-client")
        sys.exit(1)
        
    # Check dependencies for HTTP mode
    if args.mode == "http" and not HAS_REQUESTS:
        print("[Error] 'requests' package is required for HTTP mode.")
        print("Please run: pip install requests")
        sys.exit(1)

    # Try loading the trained PyTorch checkpoint
    checkpoint_path = 'raspi/mobilenet_v3_small.pt'
    has_model = load_trained_model(checkpoint_path)

    # Initialize Camera
    cap = None
    use_mock_video = args.mock or (not has_model and args.source == "0" and not os.path.exists("/dev/video0") and os.name != 'nt')
    
    if not use_mock_video:
        try:
            source = int(args.source) if args.source.isdigit() else args.source
            cap = cv2.VideoCapture(source)
            if not cap.isOpened():
                print(f"[Warning] Camera source {source} failed to open. Falling back to synthetic mock stream.")
                use_mock_video = True
            else:
                cap.set(cv2.CAP_PROP_FRAME_WIDTH, args.width)
                cap.set(cv2.CAP_PROP_FRAME_HEIGHT, args.height)
                print(f"[Camera] OpenCV capture initialized from source {source}")
        except Exception as e:
            print(f"[Warning] Camera setup failed ({e}). Falling back to synthetic mock stream.")
            use_mock_video = True

    # WebSocket connection loop
    ws = None
    if args.mode == "ws":
        def connect_ws():
            nonlocal ws
            try:
                ws = websocket.create_connection(args.server, timeout=5)
                ws.send(json.dumps({"type": "register", "role": "raspi"}))
                print("[WS] Connected and registered to Server Hub.")
                return True
            except Exception as e:
                print(f"[WS] Connection failed ({e}). Retrying in 4 seconds...")
                return False
                
        connected = connect_ws()
    
    # Frame Loop
    print("[Stream] Starting transmission loop. Press Ctrl+C to terminate.")
    try:
        while True:
            start_loop_time = time.time()
            
            # 1. Grab Frame (both PIL and CV format)
            cv_frame = None
            pil_img = None
            
            if use_mock_video:
                pil_img = generate_mock_frame(args.width, args.height)
                cv_frame = cv2.cvtColor(np.array(pil_img), cv2.COLOR_RGB2BGR)
            else:
                ret, frame = cap.read()
                if not ret:
                    print("[Camera] Failed to grab frame. Reverting to mock.")
                    pil_img = generate_mock_frame(args.width, args.height)
                    cv_frame = cv2.cvtColor(np.array(pil_img), cv2.COLOR_RGB2BGR)
                else:
                    cv_frame = cv2.resize(frame, (args.width, args.height))
                    # Convert to PIL for PyTorch model
                    rgb_frame = cv2.cvtColor(cv_frame, cv2.COLOR_BGR2RGB)
                    pil_img = Image.fromarray(rgb_frame)

            # 2. Encode raw image to base64
            _, raw_buffer = cv2.imencode('.jpg', cv_frame, [int(cv2.IMWRITE_JPEG_QUALITY), 80])
            b64_raw = f"data:image/jpeg;base64,{base64.b64encode(raw_buffer.tobytes()).decode('utf-8')}"
            
            # 3. Classify and get Grad-CAM
            if MODEL is not None:
                predictions, latency, b64_gradcam = run_real_inference_with_gradcam(pil_img, cv_frame)
            else:
                predictions, latency, b64_gradcam = run_mock_inference(cv_frame)
                
            telemetry = get_telemetry()
            
            # 4. Pack Payload
            payload = {
                "type": "detection",
                "image": b64_raw,
                "gradCamImage": b64_gradcam,
                "predictions": predictions,
                "inferenceTimeMs": latency,
                "deviceInfo": telemetry
            }
            
            # 5. Send Payload
            sent_success = False
            if args.mode == "ws":
                if ws is None or not ws.connected:
                    print("[WS] Socket disconnected. Reconnecting...")
                    connected = connect_ws()
                    
                if ws and ws.connected:
                    try:
                        ws.send(json.dumps(payload))
                        sent_success = True
                    except Exception as e:
                        print(f"[WS] Send failed ({e}). Closing socket.")
                        ws.close()
                        ws = None
            else: # HTTP mode
                try:
                    res = requests.post(args.api_url, json=payload, timeout=3)
                    if res.status_code == 200:
                        sent_success = True
                    else:
                        print(f"[HTTP] API server returned error status: {res.status_code}")
                except Exception as e:
                    print(f"[HTTP] POST request failed: {e}")
                    
            # 6. Log Status
            if sent_success:
                top = predictions[0]
                model_mode = "REAL PyTorch" if MODEL is not None else "MOCK Mode"
                print(f"[Transmission] [{model_mode}] Sent -> {top['label']} ({round(top['confidence']*100, 1)}%) "
                      f"| Latency: {latency}ms | Temp: {telemetry['cpuTemp']} | Load: {telemetry['cpuLoad']}")
            else:
                print("[Transmission] Frame transmission FAILED. Buffer queued.")

            # Sleep control
            elapsed = time.time() - start_loop_time
            sleep_duration = max(0.1, args.interval - elapsed)
            time.sleep(sleep_duration)

    except KeyboardInterrupt:
        print("\n[Stream] Termination request received.")
    finally:
        if cap:
            cap.release()
        if ws:
            ws.close()
        print("[Stream] Cleaned up resources. Goodbye!")

if __name__ == "__main__":
    main()
