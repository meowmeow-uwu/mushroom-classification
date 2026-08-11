import torch.nn as nn

from com.mushroom.classification.core.domain.ModelArchitecture import ModelArchitecture
from com.mushroom.classification.core.interfaces.IModelFactory import IModelFactory
from com.mushroom.classification.models.ResNetModel import ResNetModel


class MushroomModelFactory(IModelFactory):
    """
    Factory implementation for creating ResNet-18 mushroom classifier model.
    """

    def create_model(
        self,
        architecture: ModelArchitecture | str = "resnet18",
        num_classes: int = 2,
        pretrained: bool = True,
        dropout_rate: float = 0.3,
    ) -> nn.Module:
        return ResNetModel(
            model_name="resnet18",
            num_classes=num_classes,
            pretrained=pretrained,
            dropout_rate=dropout_rate,
        )
