from typing import Callable, Tuple
import torchvision.transforms as T
from com.mushroom.classification.core.interfaces.ITransformProvider import ITransformProvider


class TransformProviderImpl(ITransformProvider):
    """
    Standard implementation of ITransformProvider using torchvision transforms.
    """

    IMAGENET_MEAN = [0.485, 0.456, 0.406]
    IMAGENET_STD = [0.229, 0.224, 0.225]

    def get_train_transform(self, img_size: int = 224) -> Callable:
        return T.Compose([
            T.RandomResizedCrop(img_size, scale=(0.8, 1.0)),
            T.RandomHorizontalFlip(p=0.5),
            T.RandomVerticalFlip(p=0.2),
            T.RandomRotation(degrees=15),
            T.ColorJitter(brightness=0.2, contrast=0.2, saturation=0.2, hue=0.05),
            T.ToTensor(),
            T.Normalize(mean=self.IMAGENET_MEAN, std=self.IMAGENET_STD),
        ])

    def get_val_transform(self, img_size: int = 224) -> Callable:
        resize_dim = int(img_size * 1.14)
        return T.Compose([
            T.Resize(resize_dim),
            T.CenterCrop(img_size),
            T.ToTensor(),
            T.Normalize(mean=self.IMAGENET_MEAN, std=self.IMAGENET_STD),
        ])

    def get_transforms(self, img_size: int = 224) -> Tuple[Callable, Callable]:
        return self.get_train_transform(img_size), self.get_val_transform(img_size)
