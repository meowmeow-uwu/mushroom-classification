from dataclasses import dataclass, field
from typing import Dict, Any, List, Optional


@dataclass(frozen=True)
class EvaluationResult:
    accuracy: float
    poisonous_precision: float
    poisonous_recall: float
    poisonous_f1: float
    macro_precision: float
    macro_recall: float
    macro_f1: float
    confusion_matrix: List[List[int]]
    loss: Optional[float] = None
    roc_auc: Optional[float] = None

    def to_dict(self) -> Dict[str, Any]:
        return {
            "accuracy": self.accuracy,
            "poisonous_precision": self.poisonous_precision,
            "poisonous_recall": self.poisonous_recall,
            "poisonous_f1": self.poisonous_f1,
            "macro_precision": self.macro_precision,
            "macro_recall": self.macro_recall,
            "macro_f1": self.macro_f1,
            "confusion_matrix": self.confusion_matrix,
            "loss": self.loss,
            "roc_auc": self.roc_auc,
        }
