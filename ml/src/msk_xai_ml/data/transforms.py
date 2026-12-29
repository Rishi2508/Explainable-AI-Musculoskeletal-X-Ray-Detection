"""P1 image preprocessing and augmentation transforms (no CLAHE)."""

from __future__ import annotations

from torchvision import transforms
from torchvision.transforms import InterpolationMode

IMAGENET_MEAN = (0.485, 0.456, 0.406)
IMAGENET_STD = (0.229, 0.224, 0.225)


def build_transforms(image_size: int = 320, is_train: bool = False) -> transforms.Compose:
    """
    Builds reproducible P1 transforms:
    - RGB conversion
    - Resize to (image_size, image_size)
    - Train-only mild augmentations (h-flip, +-30 deg rotation, brightness/contrast; no v-flip)
    - Tensor conversion + ImageNet normalization
    """
    ops = [
        transforms.Lambda(lambda img: img.convert("RGB")),
        transforms.Resize((image_size, image_size)),
    ]

    if is_train:
        ops.extend(
            [
                transforms.RandomHorizontalFlip(p=0.5),
                transforms.RandomRotation(degrees=30, interpolation=InterpolationMode.BILINEAR),
                transforms.ColorJitter(brightness=0.15, contrast=0.15),
            ]
        )

    ops.extend(
        [
            transforms.ToTensor(),
            transforms.Normalize(mean=IMAGENET_MEAN, std=IMAGENET_STD),
        ]
    )
    return transforms.Compose(ops)

