from pathlib import Path
from typing import Tuple
from torch.utils.data import DataLoader

from com.mushroom.classification.core.domain.TrainingConfig import TrainingConfig
from com.mushroom.classification.core.interfaces.ITransformProvider import ITransformProvider
from com.mushroom.classification.data.MushroomDataset import MushroomDataset
from com.mushroom.classification.data.TransformProviderImpl import TransformProviderImpl


class DataLoaderFactory:
    """
    Factory Service responsible for constructing PyTorch DataLoaders.
    Follows Dependency Injection by accepting ITransformProvider.
    """

    def __init__(self, transform_provider: ITransformProvider = None) -> None:
        self._transform_provider = transform_provider or TransformProviderImpl()

    def create_data_loaders(
        self, config: TrainingConfig
    ) -> Tuple[DataLoader, DataLoader, DataLoader]:
        data_dir = Path(config.data_dir)
        root_dir = Path(config.root_dir)

        train_transform, val_transform = self._transform_provider.get_transforms(config.img_size)

        train_dataset = MushroomDataset(
            csv_file=data_dir / "train.csv",
            root_dir=root_dir,
            transform=train_transform,
        )

        val_dataset = MushroomDataset(
            csv_file=data_dir / "val.csv",
            root_dir=root_dir,
            transform=val_transform,
        )

        test_dataset = MushroomDataset(
            csv_file=data_dir / "test.csv",
            root_dir=root_dir,
            transform=val_transform,
        )

        train_loader = DataLoader(
            train_dataset,
            batch_size=config.batch_size,
            shuffle=True,
            num_workers=config.num_workers,
            pin_memory=True,
        )

        val_loader = DataLoader(
            val_dataset,
            batch_size=config.batch_size,
            shuffle=False,
            num_workers=config.num_workers,
            pin_memory=True,
        )

        test_loader = DataLoader(
            test_dataset,
            batch_size=config.batch_size,
            shuffle=False,
            num_workers=config.num_workers,
            pin_memory=True,
        )

        return train_loader, val_loader, test_loader
