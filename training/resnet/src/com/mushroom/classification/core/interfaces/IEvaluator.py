from abc import ABC, abstractmethod
from pathlib import Path
from com.mushroom.classification.core.domain.EvaluationResult import EvaluationResult


class IEvaluator(ABC):
    """
    Evaluator Service Interface for testing trained models.
    """

    @abstractmethod
    def evaluate(
        self,
        model_path: str | Path,
        model_name: str,
        csv_file: str | Path,
        root_dir: str | Path,
        output_dir: str | Path,
        img_size: int = 224,
    ) -> EvaluationResult:
        pass
