from typing import List, Optional
import numpy as np
from sklearn.metrics import (
    accuracy_score,
    precision_recall_fscore_support,
    confusion_matrix,
    roc_auc_score,
)
from com.mushroom.classification.core.domain.EvaluationResult import EvaluationResult


class MetricCalculator:
    """
    Service for calculating classification metrics (Single Responsibility Principle).
    """

    @staticmethod
    def calculate(
        y_true: np.ndarray,
        y_pred: np.ndarray,
        y_prob: Optional[np.ndarray] = None,
        loss: Optional[float] = None,
    ) -> EvaluationResult:
        acc = float(accuracy_score(y_true, y_pred))

        precision, recall, f1, _ = precision_recall_fscore_support(
            y_true, y_pred, average="binary", pos_label=1, zero_division=0
        )
        macro_p, macro_r, macro_f1, _ = precision_recall_fscore_support(
            y_true, y_pred, average="macro", zero_division=0
        )

        cm = confusion_matrix(y_true, y_pred, labels=[0, 1]).tolist()

        roc_auc_val: Optional[float] = None
        if y_prob is not None:
            try:
                if len(y_prob.shape) == 2 and y_prob.shape[1] == 2:
                    prob_poisonous = y_prob[:, 1]
                else:
                    prob_poisonous = y_prob
                roc_auc_val = float(roc_auc_score(y_true, prob_poisonous))
            except Exception:
                roc_auc_val = None

        return EvaluationResult(
            accuracy=acc,
            poisonous_precision=float(precision),
            poisonous_recall=float(recall),
            poisonous_f1=float(f1),
            macro_precision=float(macro_p),
            macro_recall=float(macro_r),
            macro_f1=float(macro_f1),
            confusion_matrix=cm,
            loss=loss,
            roc_auc=roc_auc_val,
        )
