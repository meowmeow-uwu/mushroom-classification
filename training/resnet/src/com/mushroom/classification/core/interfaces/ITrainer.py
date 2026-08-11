from abc import ABC, abstractmethod
from typing import Dict, Any
from com.mushroom.classification.core.domain.TrainingConfig import TrainingConfig


class ITrainer(ABC):
    """
    Trainer Service Interface for executing model training pipelines.
    """

    @abstractmethod
    def train(self, config: TrainingConfig) -> Dict[str, Any]:
        pass
