import json
from pathlib import Path
from typing import Optional
import matplotlib.pyplot as plt
import numpy as np
import torch
from torch.utils.data import DataLoader
from sklearn.metrics import classification_report, roc_curve, auc

from com.mushroom.classification.core.domain.EvaluationResult import EvaluationResult
from com.mushroom.classification.core.interfaces.IEvaluator import IEvaluator
from com.mushroom.classification.core.interfaces.IModelFactory import IModelFactory
from com.mushroom.classification.data.MushroomDataset import MushroomDataset
from com.mushroom.classification.data.TransformProviderImpl import TransformProviderImpl
from com.mushroom.classification.models.MushroomModelFactory import MushroomModelFactory
from com.mushroom.classification.metrics.MetricCalculator import MetricCalculator
from com.mushroom.classification.util.Plotter import Plotter


class MushroomEvaluatorService(IEvaluator):
    """
    Service executing standalone evaluation on specified split datasets.
    """

    def __init__(self, model_factory: Optional[IModelFactory] = None) -> None:
        self._model_factory = model_factory or MushroomModelFactory()
        self._transform_provider = TransformProviderImpl()

    @torch.no_grad()
    def evaluate(
        self,
        model_path: str | Path,
        model_name: str,
        csv_file: str | Path,
        root_dir: str | Path,
        output_dir: str | Path,
        img_size: int = 224,
    ) -> EvaluationResult:
        model_path = Path(model_path)
        output_dir = Path(output_dir)
        output_dir.mkdir(parents=True, exist_ok=True)

        device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        print(f"--> [MushroomEvaluatorService] Model: {model_path} on {device}")

        val_transform = self._transform_provider.get_val_transform(img_size)
        dataset = MushroomDataset(csv_file=csv_file, root_dir=root_dir, transform=val_transform)
        dataloader = DataLoader(dataset, batch_size=32, shuffle=False, num_workers=2)

        model = self._model_factory.create_model(
            architecture=model_name, num_classes=2, pretrained=False
        ).to(device)
        model.load_state_dict(torch.load(model_path, map_location=device))
        model.eval()

        all_preds, all_labels, all_probs = [], [], []

        for batch in dataloader:
            images = batch["image"].to(device)
            labels = batch["label"].to(device)

            outputs = model(images)
            probs = torch.softmax(outputs, dim=1)
            preds = torch.argmax(outputs, dim=1)

            all_preds.extend(preds.cpu().numpy())
            all_labels.extend(labels.cpu().numpy())
            all_probs.extend(probs.cpu().numpy())

        y_true = np.array(all_labels)
        y_pred = np.array(all_preds)
        y_prob = np.array(all_probs)

        result = MetricCalculator.calculate(y_true, y_pred, y_prob)

        class_names = ["Edible", "Poisonous"]
        report_text = classification_report(y_true, y_pred, target_names=class_names, digits=4)
        print("\n=== Classification Report ===")
        print(report_text)

        Plotter.plot_confusion_matrix(
            cm=result.confusion_matrix,
            class_names=class_names,
            save_path=output_dir / "confusion_matrix.png",
        )

        # Plot ROC Curve
        prob_poisonous = y_prob[:, 1] if len(y_prob.shape) == 2 else y_prob
        fpr, tpr, _ = roc_curve(y_true, prob_poisonous)
        roc_auc_val = auc(fpr, tpr)

        plt.figure(figsize=(6, 5))
        plt.plot(fpr, tpr, color="darkorange", lw=2, label=f"ROC curve (AUC = {roc_auc_val:.4f})")
        plt.plot([0, 1], [0, 1], color="navy", lw=2, linestyle="--")
        plt.xlabel("False Positive Rate")
        plt.ylabel("True Positive Rate (Recall)")
        plt.title(f"ROC Curve - {model_name}")
        plt.legend(loc="lower right")
        plt.grid(True, linestyle="--", alpha=0.6)
        plt.tight_layout()
        plt.savefig(output_dir / "roc_curve.png", dpi=300)
        plt.close()

        with open(output_dir / "evaluation_report.json", "w", encoding="utf-8") as f:
            json.dump(
                {"metrics": result.to_dict(), "classification_report": report_text},
                f,
                indent=2,
            )

        print(f"--> Evaluation completed. Output saved to: {output_dir.resolve()}")
        return result
