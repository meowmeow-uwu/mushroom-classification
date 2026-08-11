from abc import ABC, abstractmethod
from typing import Callable, Tuple


class ITransformProvider(ABC):
    """
    Interface for providing image transformations (Strategy Pattern).
    """

    @abstractmethod
    def get_train_transform(self, img_size: int) -> Callable:
        pass

    @abstractmethod
    def get_val_transform(self, img_size: int) -> Callable:
        pass

    @abstractmethod
    def get_transforms(self, img_size: int) -> Tuple[Callable, Callable]:
        pass
