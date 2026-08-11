# Mushroom AI IoT Client Node (Raspberry Pi / Embedded PC)

This directory contains the Python stream and edge detection script designed for Raspberry Pi (or any local developer PC).

The script captures frames from an active camera feed, runs local edge inference classifications, and broadcasts the live video frames alongside telemetry metadata (CPU load, CPU temperature, inference latency, prediction scores) to the central Web Interface.

---

## 📋 Requirements

The script is written in Python 3. To run it, install the following packages:

```bash
pip install websocket-client requests opencv-python pillow numpy
```

> [!NOTE]
> **Graceful Fallback**: If a camera or required libraries (like `opencv-python`) are missing from your system, the script will automatically fallback to a **Synthetic Mock Generator**. This draws virtual mushrooms on a canvas and runs mock classifications, allowing you to test the complete websocket communication flow on any computer (e.g. your development machine) without any connected camera or specialized hardware.

---

## 🚀 Getting Started

### 1. Run the WebSocket/API Server Hub
Ensure your local backend server is running in the `web/` workspace first:
```bash
# In the web/ directory
pnpm run server
```
This starts the local socket manager on `ws://localhost:5001`.

### 2. Run the Web Interface
Start the React development server:
```bash
# In the web/ directory
pnpm run dev
```
Open `http://localhost:5173/raspi` in your browser to load the Raspberry Pi Monitoring Page.

### 3. Launch the Client Script

#### A. Running in Mock / Simulation Mode (Recommended for testing on local PC)
Forces generation of mock mushroom frames and telemetries without using a webcam:
```bash
python detect_and_send.py --mock
```

#### B. Running in Real Camera Mode
Reads frames from the default webcam (Camera Index `0`):
```bash
python detect_and_send.py
```

#### C. Custom Server Port/Host Configuration
If your WebSocket server runs on a different address or IP (e.g., streaming to a remote server):
```bash
python detect_and_send.py --server ws://192.168.1.105:5001
```

---

## ⚙️ CLI Arguments

| Argument | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `--server` | `str` | `ws://localhost:5001` | WebSocket server URL to stream data to. |
| `--api-url` | `str` | `http://localhost:5001/api/detection` | HTTP URL for POST fallback. |
| `--mode` | `str` | `ws` | Communication protocol (`ws` or `http`). |
| `--interval` | `float` | `2.0` | Frame processing interval in seconds. |
| `--source` | `str` | `0` | Camera index (integer) or video file path. |
| `--mock` | `flag` | - | Forces the mock generator (no camera feed needed). |
| `--width` | `int` | `640` | Resize resolution width. |
| `--height` | `int` | `480` | Resize resolution height. |

---

## 🛠️ Edge ONNX Runtime Integration (Optional)

On a real Raspberry Pi, you can execute true hardware classification using the compiled ResNet-50 models:

1. Download the exported `model.onnx` weights into the Pi.
2. Install ONNX Runtime on the Pi:
   ```bash
   pip install onnxruntime
   ```
3. Load the model and pre-process the captured frames to an `NCHW [1, 3, 224, 224]` Float32 tensor using OpenCV, normalize with ImageNet mean/standard deviations, and feed the output tensor to the ONNX Inference Session. The client script will send the resulting class logits directly.
