import torch
import torch.nn as nn
import torchvision.models as models
from com.mushroom.classification.models.AbstractMushroomModel import AbstractMushroomModel


class ResNetModel(AbstractMushroomModel):
    """
    ResNet-18 Mushroom Classifier.
    """

    def __init__(
        self,
        model_name: str = "resnet18",
        num_classes: int = 2,
        pretrained: bool = True,
        dropout_rate: float = 0.3,
    ) -> None:
        super().__init__(model_name="resnet18", num_classes=num_classes)

        weights = models.ResNet18_Weights.DEFAULT if pretrained else None
        self.backbone = models.resnet18(weights=weights)

        in_features = self.backbone.fc.in_features
        self.backbone.fc = nn.Sequential(
            nn.Dropout(p=dropout_rate),
            nn.Linear(in_features, num_classes),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.backbone(x)
