import argparse
import sys
from pathlib import Path

# Add package root to sys.path
package_root = Path(__file__).resolve().parent.parent.parent
if str(package_root) not in sys.path:
    sys.path.insert(0, str(package_root))

from com.mushroom.classification.core.domain.TrainingConfig import TrainingConfig
from com.mushroom.classification.services.MushroomTrainerService import MushroomTrainerService
from com.mushroom.classification.services.MushroomEvaluatorService import MushroomEvaluatorService
from com.mushroom.classification.services.OnnxExporterService import OnnxExporterService


class Application:
    """
    Main Application EntryPoint following Java-style application structure.
    Coordinates CLI commands for training, evaluation, and ONNX export.
    """

    @staticmethod
    def main(args_list=None) -> None:
        parser = argparse.ArgumentParser(description="Mushroom Classification Framework Application")
        subparsers = parser.add_subparsers(dest="command", required=True, help="Available commands")

        # Train subcommand
        train_parser = subparsers.add_parser("train", help="Train a mushroom classifier model")
        train_parser.add_argument("--config", type=str, default="training/resnet/configs/resnet18.json", help="Path to config JSON file")
        train_parser.add_argument("--model-name", type=str, default=None, help="Override model architecture")
        train_parser.add_argument("--epochs", type=int, default=None, help="Override number of epochs")
        train_parser.add_argument("--batch-size", type=int, default=None, help="Override batch size")

        # Evaluate subcommand
        eval_parser = subparsers.add_parser("eval", help="Evaluate trained model on split dataset")
        eval_parser.add_argument("--model-path", type=str, default="training/resnet/checkpoints/best_model.pth", help="Path to checkpoint")
        eval_parser.add_argument("--model-name", type=str, default="resnet18", help="Architecture name")
        eval_parser.add_argument("--csv-file", type=str, default="training/processed/test.csv", help="Split CSV file")
        eval_parser.add_argument("--root-dir", type=str, default=".", help="Dataset root dir")
        eval_parser.add_argument("--output-dir", type=str, default="training/resnet/eval_results", help="Output directory")

        # Export subcommand
        export_parser = subparsers.add_parser("export", help="Export PyTorch model to ONNX format")
        export_parser.add_argument("--model-path", type=str, default="training/resnet/checkpoints/best_model.pth", help="Path to checkpoint")
        export_parser.add_argument("--model-name", type=str, default="resnet18", help="Architecture name")
        export_parser.add_argument("--output-dir", type=str, default="web/public/models/resnet18", help="Output directory for Web App")

        parsed_args = parser.parse_args(args_list)

        if parsed_args.command == "train":
            if Path(parsed_args.config).exists():
                config = TrainingConfig.from_json(parsed_args.config)
            else:
                config = TrainingConfig()

            # Apply overrides if provided
            overrides = {}
            if parsed_args.model_name:
                overrides["model_name"] = parsed_args.model_name
            if parsed_args.epochs:
                overrides["epochs"] = parsed_args.epochs
            if parsed_args.batch_size:
                overrides["batch_size"] = parsed_args.batch_size

            if overrides:
                cfg_dict = config.to_dict()
                cfg_dict.update(overrides)
                config = TrainingConfig(**cfg_dict)

            trainer = MushroomTrainerService()
            trainer.train(config)

        elif parsed_args.command == "eval":
            evaluator = MushroomEvaluatorService()
            evaluator.evaluate(
                model_path=parsed_args.model_path,
                model_name=parsed_args.model_name,
                csv_file=parsed_args.csv_file,
                root_dir=parsed_args.root_dir,
                output_dir=parsed_args.output_dir,
            )

        elif parsed_args.command == "export":
            exporter = OnnxExporterService()
            exporter.export(
                model_path=parsed_args.model_path,
                model_name=parsed_args.model_name,
                output_dir=parsed_args.output_dir,
            )


if __name__ == "__main__":
    Application.main()
