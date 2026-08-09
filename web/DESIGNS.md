# DESIGNS.md

## 1. Overview

The application is a **browser-based mushroom classification demo**.

Its main purpose is to demonstrate **edge inference** using an exported ONNX model.

There is no AI inference server in the main design.

```text
Browser
  ↓
React + TypeScript
  ↓
Image preprocessing
  ↓
ONNX Runtime Web
  ↓
model.onnx
  ↓
Prediction
```

---

## 2. Design Goal

The demo should prove this statement:

> A trained mushroom classification model can be exported to ONNX and executed directly on the user's device/browser without sending the image to an AI server.

The application should remain small and focused.

---

## 3. System Context

The project is split across team members.

```text
Person 1
Dataset preparation
↓
Training data ready
↓
Model training

Person 2
Training pipeline
↓
ONNX export
↓
Model contract

Person 3
Web demo
↓
Browser inference
↓
Prediction UI

Person 4
Evaluation / robustness / augmentation / experiment support
```

The web application starts independently using mock results and later integrates exported ONNX files.

---

## 4. High-Level Architecture

```text
                     Browser
                        │
                React + TypeScript
                        │
          ┌─────────────┴─────────────┐
          │                           │
     Image Handling                Demo UI
          │                           │
          ↓                           │
     Preprocessing                    │
          │                           │
          ↓                           │
   ONNX Runtime Web                   │
          │                           │
          ↓                           │
      model.onnx                      │
          │                           │
          ↓                           │
       logits                         │
          │                           │
          ↓                           │
      softmax                         │
          │                           │
          ↓                           │
   Top-K predictions ─────────────────┘
```

---

## 5. No-Server Inference Design

The default architecture does not include:

```text
React
↓
HTTP API
↓
Spring Boot / FastAPI
↓
ONNX Runtime
```

Instead:

```text
React
↓
ONNX Runtime Web
↓
Local inference
```

Advantages for this project:

- clearly demonstrates edge deployment;
- avoids building a second AI backend;
- avoids image upload for inference;
- reduces infrastructure work;
- keeps the demo aligned with the ONNX export task;
- allows the web team to focus on deployment and user interaction.

A static hosting service may still be used to serve the web files and ONNX assets.

Static hosting is not an AI inference server.

---

## 6. Core User Flow

```text
Open application
      ↓
Model loads
      ↓
Select image
      ↓
Preview image
      ↓
Click Analyze
      ↓
Preprocess image
      ↓
Run ONNX inference
      ↓
Postprocess output
      ↓
Display Top-3 predictions
      ↓
Display confidence
      ↓
Display inference time
```

---

## 7. UI Design

### Main Screen

```text
┌───────────────────────────────────────────┐
│ Mushroom Recognition                     │
│                                           │
│ [ Upload Image ]                          │
│                                           │
│ ┌───────────────────────────────────────┐ │
│ │                                       │ │
│ │            Image Preview              │ │
│ │                                       │ │
│ └───────────────────────────────────────┘ │
│                                           │
│ [ Analyze ]                               │
│                                           │
│ Prediction                                │
│ Amanita muscaria                          │
│ ███████████████████░ 92.4%                │
│                                           │
│ Other possibilities                       │
│ 1. Amanita muscaria          92.4%        │
│ 2. Amanita pantherina         4.8%        │
│ 3. Amanita rubescens          1.7%        │
│                                           │
│ Model: ResNet50                           │
│ Runtime: ONNX Runtime Web                 │
│ Execution: Local device                   │
│ Inference: 87 ms                          │
│ Image sent to server: No                  │
└───────────────────────────────────────────┘
```

---

## 8. Model Contract

The web application should not guess model behavior.

The training/export pipeline must provide:

```text
model.onnx
labels.json
model-config.json
```

### Model Configuration

Recommended schema:

```json
{
  "modelName": "ResNet50",
  "inputSize": [224, 224],
  "channels": 3,
  "colorFormat": "RGB",
  "layout": "NCHW",
  "mean": [0.485, 0.456, 0.406],
  "std": [0.229, 0.224, 0.225],
  "outputType": "logits",
  "topK": 3
}
```

### Labels

```json
[
  "Agaricus_x",
  "Amanita_y",
  "Boletus_z"
]
```

The index in the output tensor must match the index in `labels.json`.

---

## 9. Preprocessing Design

Preprocessing must reproduce the training pipeline.

```text
Input Image
    ↓
Decode
    ↓
Resize to model input size
    ↓
RGB conversion
    ↓
Pixel scaling
    ↓
Normalize(mean, std)
    ↓
Reorder to model tensor layout
    ↓
Create ONNX tensor
```

The exact values come from `model-config.json`.

Do not duplicate model-specific constants across UI components.

---

## 10. Inference Design

### Initialization

```text
Application starts
↓
Read model config
↓
Read labels
↓
Load ONNX model
↓
Create inference session
↓
Ready
```

### Prediction

```text
Prepared tensor
↓
session.run(...)
↓
Output tensor
↓
Logits or probabilities
↓
Softmax if required
↓
Pair probability with label
↓
Sort descending
↓
Top-K
```

---

## 11. Timing

Measure the model inference separately.

Recommended:

```text
start = performance.now()
session.run(...)
end = performance.now()

inferenceTime = end - start
```

Do not mix:

- image selection time;
- preview rendering time;
- UI animation time;

with model inference time.

If useful, preprocessing time may be displayed separately.

---

## 12. Model Comparison

If the team exports multiple models:

```text
ResNet50
ViT-B/16
Hybrid
```

the web can optionally provide:

```text
Model Selector

○ ResNet50
○ ViT-B/16
● Hybrid
```

Recommended asset layout:

```text
public/models/
├── resnet50/
│   ├── model.onnx
│   ├── labels.json
│   └── model-config.json
│
├── vit-b16/
│   ├── model.onnx
│   ├── labels.json
│   └── model-config.json
│
└── hybrid/
    ├── model.onnx
    ├── labels.json
    └── model-config.json
```

The same image can then be evaluated by different models.

Example:

```text
                  Same Image

ResNet50          ViT-B/16          Hybrid
81%               87%               94%
50 ms             95 ms             130 ms
```

This feature is optional and should be implemented only after the basic single-model flow is stable.

---

## 13. Robustness Demo

Optional P2 feature.

The browser can apply simple image transformations:

```text
Original
Blur
Dark
Noise
```

Flow:

```text
Original Image
      ↓
Select condition
      ↓
Apply transformation
      ↓
Preprocess
      ↓
Inference
      ↓
Compare result
```

Example:

```text
Original → 94%
Blur     → 86%
Dark     → 79%
```

This is for demonstration only and should not block the core application.

---

## 14. Session History

Optional P1 feature.

Store prediction history only in memory or browser session state.

Example:

```text
PredictionRecord
├── timestamp
├── image preview URL
├── model
├── top prediction
├── confidence
└── inference time
```

No database is required.

---

## 15. Error States

The UI should support:

```text
Model loading
Model ready
Image selected
Running inference
Prediction complete
Error
```

Important errors:

- model file missing;
- model cannot be loaded;
- unsupported image;
- preprocessing failure;
- incorrect tensor shape;
- inference failure;
- output count does not match labels.

---

## 16. Privacy Behavior

For the core inference flow:

```text
User Image
↓
Browser Memory
↓
Local ONNX Inference
↓
Prediction
```

The image is not required to leave the device for AI inference.

The UI should state:

```text
Execution: Local device
Image sent to server: No
```

Do not claim stronger privacy guarantees than the implementation actually provides.

---

## 17. Safety Notice

The classifier is a research/demo system.

The application must not present predictions as a reliable basis for deciding whether a mushroom is safe to eat.

Recommended notice:

> This model is for research and demonstration only. Do not use its prediction to decide whether a mushroom is safe to eat.

---

## 18. Development Plan

### Phase 1 — UI with Mock Data

```text
Upload
↓
Preview
↓
Analyze
↓
Mock result
```

Deliverables:

- main layout;
- upload component;
- image preview;
- prediction UI;
- Top-K UI;
- model information UI.

### Phase 2 — ONNX Integration

```text
model.onnx
↓
ONNX Runtime Web
↓
Real prediction
```

Deliverables:

- model loader;
- preprocessing;
- inference;
- postprocessing;
- inference timing.

### Phase 3 — Integration Validation

Compare web output with the training/export pipeline using the same test images.

Expected:

```text
Same image
↓
Same preprocessing
↓
Same model
↓
Same / equivalent Top-1 and Top-K result
```

Any large mismatch should be treated as an integration bug.

### Phase 4 — Optional Features

Only after P0 is stable:

```text
Camera
Model comparison
Session history
Robustness demo
```

---

## 19. Acceptance Criteria

The demo is accepted when:

1. the app runs in a modern browser;
2. a user can upload a mushroom image;
3. the image is previewed;
4. the correct ONNX model is loaded;
5. preprocessing follows the model contract;
6. inference runs locally in the browser;
7. Top-3 predictions are displayed;
8. confidence is displayed;
9. inference time is displayed;
10. model/runtime information is visible;
11. errors are handled cleanly;
12. no backend AI inference is required;
13. the research-only disclaimer is visible.

---

## 20. Final Scope

```text
React + TypeScript
        ↓
Image Upload
        ↓
Image Preprocessing
        ↓
ONNX Runtime Web
        ↓
model.onnx
        ↓
Top-K Prediction
        ↓
Confidence + Inference Time
```

This is an **AI edge deployment demo**, not a general-purpose web platform.
