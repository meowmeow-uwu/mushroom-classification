from pathlib import Path
from typing import Callable, Optional, Dict, Any
import pandas as pd
from PIL import Image, ImageFile
import torch
from torch.utils.data import Dataset

ImageFile.LOAD_TRUNCATED_IMAGES = True


class MushroomDataset(Dataset):
    """
    Implementation of PyTorch Dataset for mushroom binary classification.
    Adheres to Single Responsibility Principle (SRP) by managing data loading.
    """

    def __init__(
        self,
        csv_file: str | Path,
        root_dir: str | Path,
        transform: Optional[Callable] = None,
    ) -> None:
        self._csv_file = Path(csv_file)
        self._root_dir = Path(root_dir)
        self._transform = transform

        if not self._csv_file.exists():
            raise FileNotFoundError(f"Manifest file not found: {self._csv_file}")

        self._dataframe: pd.DataFrame = pd.read_csv(self._csv_file)
        self._validate_schema()

    def _validate_schema(self) -> None:
        required = {"filepath", "label"}
        if not required.issubset(self._dataframe.columns):
            missing = required - set(self._dataframe.columns)
            raise ValueError(f"CSV missing required columns: {missing}")

    def __len__(self) -> int:
        return len(self._dataframe)

    def __getitem__(self, idx: int) -> Dict[str, Any]:
        row = self._dataframe.iloc[idx]
        rel_path = str(row["filepath"])

        # Resolve image filepath robustly
        img_path = self._root_dir / rel_path
        if not img_path.exists():
            alt_path = self._root_dir / "training" / rel_path
            if alt_path.exists():
                img_path = alt_path
            else:
                raise FileNotFoundError(f"Image file not found: {img_path}")

        try:
            image = Image.open(img_path).convert("RGB")
        except Exception as err:
            raise RuntimeError(f"Failed to load image {img_path}: {err}") from err

        label = int(row["label"])

        if self._transform is not None:
            image = self._transform(image)

        return {
            "image": image,
            "label": torch.tensor(label, dtype=torch.long),
            "filepath": rel_path,
            "species": str(row.get("species", "unknown")),
        }
