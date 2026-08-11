from pathlib import Path
from typing import Optional
import torch
import torch.nn as nn


class EarlyStopping:
    """
    Early stopping helper class to halt training when validation metric stops improving.
    """

    def __init__(
        self,
        patience: int = 7,
        min_delta: float = 1e-4,
        mode: str = "max",
        checkpoint_path: str | Path = "best_model.pth",
    ) -> None:
        self._patience = patience
        self._min_delta = min_delta
        self._mode = mode
        self._checkpoint_path = Path(checkpoint_path)

        self._counter: int = 0
        self._best_score: Optional[float] = None
        self._early_stop: bool = False

    @property
    def early_stop(self) -> bool:
        return self._early_stop

    def __call__(self, val_metric: float, model: nn.Module) -> bool:
        score = -val_metric if self._mode == "min" else val_metric

        if self._best_score is None:
            self._best_score = score
            self.save_checkpoint(model)
        elif score < self._best_score + self._min_delta:
            self._counter += 1
            if self._counter >= self._patience:
                self._early_stop = True
        else:
            self._best_score = score
            self.save_checkpoint(model)
            self._counter = 0

        return self._early_stop

    def save_checkpoint(self, model: nn.Module) -> None:
        self._checkpoint_path.parent.mkdir(parents=True, exist_ok=True)
        torch.save(model.state_dict(), self._checkpoint_path)
