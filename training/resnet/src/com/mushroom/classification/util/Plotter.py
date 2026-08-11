from pathlib import Path
from typing import Dict, List
import matplotlib.pyplot as plt
import numpy as np
import seaborn as sns


class Plotter:
    """
    Visualization Utility for plotting training curves, confusion matrices, and ROC curves.
    """

    @staticmethod
    def plot_training_history(history: Dict[str, List[float]], save_dir: str | Path) -> None:
        save_path = Path(save_dir)
        save_path.mkdir(parents=True, exist_ok=True)
        epochs = range(1, len(history.get("train_loss", [])) + 1)

        # Plot Loss Curves
        plt.figure(figsize=(8, 5))
        if "train_loss" in history:
            plt.plot(epochs, history["train_loss"], label="Train Loss", color="blue")
        if "val_loss" in history:
            plt.plot(epochs, history["val_loss"], label="Val Loss", color="orange")
        plt.title("Training and Validation Loss")
        plt.xlabel("Epoch")
        plt.ylabel("Loss")
        plt.legend()
        plt.grid(True, linestyle="--", alpha=0.6)
        plt.tight_layout()
        plt.savefig(save_path / "loss_curve.png", dpi=300)
        plt.close()

        # Plot Metrics Curves
        plt.figure(figsize=(8, 5))
        if "val_accuracy" in history:
            plt.plot(epochs, history["val_accuracy"], label="Val Accuracy", color="green")
        if "val_f1" in history:
            plt.plot(epochs, history["val_f1"], label="Val F1 (Poisonous)", color="red")
        plt.title("Validation Performance Metrics")
        plt.xlabel("Epoch")
        plt.ylabel("Score")
        plt.legend()
        plt.grid(True, linestyle="--", alpha=0.6)
        plt.tight_layout()
        plt.savefig(save_path / "metrics_curve.png", dpi=300)
        plt.close()

    @staticmethod
    def plot_confusion_matrix(
        cm: List[List[int]], class_names: List[str], save_path: str | Path
    ) -> None:
        path = Path(save_path)
        path.parent.mkdir(parents=True, exist_ok=True)

        plt.figure(figsize=(6, 5))
        sns.heatmap(
            np.array(cm),
            annot=True,
            fmt="d",
            cmap="Blues",
            xticklabels=class_names,
            yticklabels=class_names,
            cbar=False,
        )
        plt.xlabel("Predicted Class")
        plt.ylabel("True Class")
        plt.title("Confusion Matrix")
        plt.tight_layout()
        plt.savefig(path, dpi=300)
        plt.close()
