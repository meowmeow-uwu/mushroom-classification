from abc import ABC, abstractmethod
import torch
import torch.nn as nn


class AbstractMushroomModel(nn.Module, ABC):
    """
    Abstract Base Class for Mushroom Classification PyTorch Models (LSP compliant).
    """

    def __init__(self, model_name: str, num_classes: int = 2) -> None:
        super().__init__()
        self._model_name = model_name
        self._num_classes = num_classes

    @property
    def model_name(self) -> str:
        return self._model_name

    @property
    def num_classes(self) -> int:
        return self._num_classes

    @abstractmethod
    def forward(self, x: torch.Tensor) -> torch.Tensor:
        pass
