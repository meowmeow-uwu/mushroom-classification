from enum import Enum


class ModelArchitecture(Enum):
    RESNET18 = "resnet18"

    @classmethod
    def from_string(cls, name: str) -> "ModelArchitecture":
        for member in cls:
            if member.value.lower() == name.lower():
                return member
        raise ValueError(f"Unsupported model architecture: {name}. Only 'resnet18' is supported.")
