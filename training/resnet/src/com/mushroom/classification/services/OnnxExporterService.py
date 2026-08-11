import json
from pathlib import Path
from typing import Optional
import numpy as np
import torch
import onnx
import onnxruntime as ort

from com.mushroom.classification.core.interfaces.IExporter import IExporter
from com.mushroom.classification.core.interfaces.IModelFactory import IModelFactory
from com.mushroom.classification.models.MushroomModelFactory import MushroomModelFactory


class OnnxExporterService(IExporter):
    """
    Service for converting PyTorch checkpoints into ONNX model artifacts for web deployment.
    """

    def __init__(self, model_factory: Optional[IModelFactory] = None) -> None:
        self._model_factory = model_factory or MushroomModelFactory()

    def export(
        self,
        model_path: str | Path,
        model_name: str,
        output_dir: str | Path,
        img_size: int = 224,
        opset_version: int = 14,
    ) -> Path:
        model_path = Path(model_path)
        output_dir = Path(output_dir)
        output_dir.mkdir(parents=True, exist_ok=True)

        print(f"--> [OnnxExporterService] Exporting {model_name} from {model_path}")

        device = torch.device("cpu")
        model = self._model_factory.create_model(
            architecture=model_name, num_classes=2, pretrained=False
        ).to(device)

        if model_path.exists():
            model.load_state_dict(torch.load(model_path, map_location=device))
            print(f"--> Loaded trained weights from {model_path}")
        else:
            print(f"--> Warning: Checkpoint {model_path} not found. Exporting base structure.")

        model.eval()

        dummy_input = torch.randn(1, 3, img_size, img_size, dtype=torch.float32)
        onnx_file_path = output_dir / "model.onnx"

        torch.onnx.export(
            model,
            dummy_input,
            str(onnx_file_path),
            export_params=True,
            opset_version=opset_version,
            do_constant_folding=True,
            input_names=["input"],
            output_names=["output"],
            dynamic_axes={
                "input": {0: "batch_size"},
                "output": {0: "batch_size"},
            },
        )

        onnx_model = onnx.load(str(onnx_file_path))
        onnx.checker.check_model(onnx_model)

        # Validate PyTorch vs ONNX Runtime precision equivalence
        with torch.no_grad():
            torch_out = model(dummy_input).numpy()

        ort_session = ort.InferenceSession(str(onnx_file_path))
        ort_inputs = {ort_session.get_inputs()[0].name: dummy_input.numpy()}
        ort_outs = ort_session.run(None, ort_inputs)[0]
        np.testing.assert_allclose(torch_out, ort_outs, rtol=1e-3, atol=1e-5)

        # Write labels.json and model-config.json
        with open(output_dir / "labels.json", "w", encoding="utf-8") as f:
            json.dump(["edible", "poisonous"], f, indent=2)

        model_config = {
            "id": model_name,
            "inputSize": [img_size, img_size],
            "mean": [0.485, 0.456, 0.406],
            "std": [0.229, 0.224, 0.225],
            "labels": ["edible", "poisonous"],
            "numClasses": 2,
            "format": "onnx",
        }

        with open(output_dir / "model-config.json", "w", encoding="utf-8") as f:
            json.dump(model_config, f, indent=2)

        print(f"--> [OnnxExporterService] Successfully exported ONNX bundle to: {output_dir.resolve()}")
        return onnx_file_path
