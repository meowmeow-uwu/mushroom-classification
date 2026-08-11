from dataclasses import dataclass, field
import json
from pathlib import Path
from typing import Dict, Any


@dataclass(frozen=True)
class TrainingConfig:
    model_name: str = "resnet18"
    data_dir: str = "training/processed"
    root_dir: str = "."
    output_dir: str = "training/resnet18"
    epochs: int = 20
    batch_size: int = 32
    lr: float = 0.0003
    weight_decay: float = 0.0001
    img_size: int = 224
    patience: int = 7
    seed: int = 42
    num_workers: int = 2
    num_classes: int = 2
    dropout_rate: float = 0.3

    @staticmethod
    def from_json(json_path: str | Path) -> "TrainingConfig":
        path = Path(json_path)
        if not path.exists():
            raise FileNotFoundError(f"Config file not found at: {path}")

        with open(path, "r", encoding="utf-8") as f:
            data: Dict[str, Any] = json.load(f)

        return TrainingConfig(**data)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "model_name": self.model_name,
            "data_dir": self.data_dir,
            "root_dir": self.root_dir,
            "output_dir": self.output_dir,
            "epochs": self.epochs,
            "batch_size": self.batch_size,
            "lr": self.lr,
            "weight_decay": self.weight_decay,
            "img_size": self.img_size,
            "patience": self.patience,
            "seed": self.seed,
            "num_workers": self.num_workers,
            "num_classes": self.num_classes,
            "dropout_rate": self.dropout_rate,
        }
