from abc import ABC, abstractmethod
from pathlib import Path


class IExporter(ABC):
    """
    Model Exporter Interface for ONNX export and web deployment artifact generation.
    """

    @abstractmethod
    def export(
        self,
        model_path: str | Path,
        model_name: str,
        output_dir: str | Path,
        img_size: int = 224,
        opset_version: int = 14,
    ) -> Path:
        pass
