from abc import ABC, abstractmethod
import torch.nn as nn
from com.mushroom.classification.core.domain.ModelArchitecture import ModelArchitecture


class IModelFactory(ABC):
    """
    Abstract Factory Interface for building mushroom classifier PyTorch models.
    """

    @abstractmethod
    def create_model(
        self,
        architecture: ModelArchitecture | str,
        num_classes: int = 2,
        pretrained: bool = True,
        dropout_rate: float = 0.3,
    ) -> nn.Module:
        pass
