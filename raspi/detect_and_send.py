#!/usr/bin/env python3
import os
import sys
import time
import json
import base64
import random
import argparse
from io import BytesIO

# Try to import optional packages
try:
    import cv2
    HAS_OPENCV = True
except ImportError:
    HAS_OPENCV = False

try:
    from PIL import Image, ImageDraw
    HAS_PIL = True
except ImportError:
    HAS_PIL = False

try:
    import numpy as np
    HAS_NUMPY = True
except ImportError:
    HAS_NUMPY = False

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
    """Generates a synthetic mushroom frame using PIL as a backup."""
    if not HAS_PIL:
        print("[Error] PIL library is required for mock frame generation. Run: pip install pillow")
        sys.exit(1)
        
    img = Image.new("RGB", (width, height), color=(20, 20, 25))
    draw = ImageDraw.Draw(img)
    
    # Draw simple background grid
    for x in range(0, width, 40):
        draw.line([(x, 0), (x, height)], fill=(30, 30, 40), width=1)
    for y in range(0, height, 40):
        draw.line([(0, y), (width, y)], fill=(30, 30, 40), width=1)

    # Draw ground
    draw.rectangle([0, int(height * 0.8), width, height], fill=(15, 45, 15))
    
    # Draw mushroom (stem and cap)
    stem_color = (235, 230, 220)
    cap_color = random.choice([
        (220, 40, 40),   # Amanita Red
        (139, 90, 43),   # Porcini Brown
        (255, 185, 15),  # Chanterelle Yellow
        (180, 180, 180)  # Oyster Grey
    ])
    
    # Draw Stem
    draw.rectangle([
        int(width * 0.45), int(height * 0.5), 
        int(width * 0.55), int(height * 0.8)
    ], fill=stem_color, outline=(100, 100, 100))
    
    # Draw Cap
    draw.chord([
        int(width * 0.3), int(height * 0.32), 
        int(width * 0.7), int(height * 0.58)
    ], 180, 360, fill=cap_color, outline=(80, 80, 80))
    
    # Add white dots if it's red (Amanita)
    if cap_color == (220, 40, 40):
        dots = [
            (int(width * 0.4), int(height * 0.38)),
            (int(width * 0.5), int(height * 0.35)),
            (int(width * 0.6), int(height * 0.38)),
            (int(width * 0.45), int(height * 0.43)),
            (int(width * 0.55), int(height * 0.43))
        ]
        for dot in dots:
            draw.ellipse([dot[0] - 6, dot[1] - 6, dot[0] + 6, dot[1] + 6], fill=(255, 255, 255))
            
    # Draw target reticle overlay
    draw.rectangle([int(width * 0.25), int(height * 0.25), int(width * 0.75), int(height * 0.78)], 
                   outline=(0, 220, 255), width=2)
    draw.text((int(width * 0.26), int(height * 0.26)), "EDGE AI ACTIVE", fill=(0, 220, 255))

    # Convert to JPEG bytes
    buffer = BytesIO()
    img.save(buffer, format="JPEG", quality=85)
    return buffer.getvalue()

def run_inference():
    """Performs simulated classification. Returns top-3 predictions."""
    # Simulating classification probabilities
    primary_idx = random.randint(0, len(MUSHROOM_CLASSES) - 1)
    
    # Primary classification confidence
    conf1 = random.uniform(0.72, 0.98)
    
    # Generate secondary predictions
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
    
    # Simulated inference latency on Raspberry Pi (ResNet50 model)
    latency = round(random.uniform(32.4, 68.2), 1)
    
    return predictions, latency

def get_telemetry():
    """Generates dummy telemetry stats similar to Raspi sensors."""
    cpu_temp = f"{round(random.uniform(41.2, 54.8), 1)} C"
    cpu_load = f"{round(random.uniform(6.5, 24.1), 1)}%"
    return {
        "cpuTemp": cpu_temp,
        "cpuLoad": cpu_load
    }

def main():
    args = parse_args()
    print("=======================================================")
    print("🍄 Mushroom AI IoT Client Node initialized")
    print(f"📡 Remote mode:   {args.mode.upper()}")
    print(f"🔗 Target Server: {args.server if args.mode == 'ws' else args.api_url}")
    print(f"⏱️ Stream rate:  Every {args.interval}s")
    print("=======================================================")
    
    # Check dependencies for WebSocket mode
    if args.mode == "ws" and not HAS_WEBSOCKET:
        print("[Error] 'websocket-client' package is required for WS mode.")
        print("Please run: pip install websocket-client")
        print("Or switch to HTTP POST mode: python detect_and_send.py --mode http")
        sys.exit(1)
        
    # Check dependencies for HTTP mode
    if args.mode == "http" and not HAS_REQUESTS:
        print("[Error] 'requests' package is required for HTTP mode.")
        print("Please run: pip install requests")
        sys.exit(1)

    # Initialize OpenCV Camera
    cap = None
    use_mock_video = args.mock or not HAS_OPENCV
    
    if not use_mock_video:
        try:
            # Check if source is a number (camera index)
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
                # Register roles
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
            
            # 1. Grab Frame
            frame_bytes = None
            if use_mock_video:
                frame_bytes = generate_mock_frame(args.width, args.height)
            else:
                ret, frame = cap.read()
                if not ret:
                    print("[Camera] Failed to grab frame. Reverting to mock.")
                    frame_bytes = generate_mock_frame(args.width, args.height)
                else:
                    # Resize and compress
                    frame_resized = cv2.resize(frame, (args.width, args.height))
                    _, buffer = cv2.imencode('.jpg', frame_resized, [int(cv2.IMWRITE_JPEG_QUALITY), 80])
                    frame_bytes = buffer.tobytes()

            # 2. Encode to base64 data URI
            b64_image = f"data:image/jpeg;base64,{base64.b64encode(frame_bytes).decode('utf-8')}"
            
            # 3. Classify and get telemetries
            predictions, latency = run_inference()
            telemetry = get_telemetry()
            
            # 4. Pack Payload
            payload = {
                "type": "detection",
                "image": b64_image,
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
                print(f"[Transmission] Sent -> {top['label']} ({round(top['confidence']*100, 1)}%) "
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
