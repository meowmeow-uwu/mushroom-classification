import random
import numpy as np
import torch


class SeedManager:
    """
    Utility class to set deterministic seeds across random, numpy, and PyTorch.
    """

    @staticmethod
    def set_seed(seed: int = 42) -> None:
        random.seed(seed)
        np.random.seed(seed)
        torch.manual_seed(seed)
        torch.cuda.manual_seed_all(seed)
        torch.backends.cudnn.deterministic = True
        torch.backends.cudnn.benchmark = False
