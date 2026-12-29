"""DenseNet-169 study-level mean-pooling baseline for MURA."""

from __future__ import annotations

from typing import Optional

import torch
import torch.nn as nn
from torchvision.models import DenseNet169_Weights, densenet169


class DenseNet169Baseline(nn.Module):
    """
    Extracts per-view embeddings with a DenseNet-169 backbone (classification head removed),
    aggregates views belonging to the same study via masked mean pooling, and outputs
    one study-level logit via a binary classification head.
    """

    def __init__(self, pretrained: bool = True, dropout: float = 0.2) -> None:
        super().__init__()
        weights = DenseNet169_Weights.DEFAULT if pretrained else None
        backbone = densenet169(weights=weights)
        self.feature_dim: int = backbone.classifier.in_features  # 1664 for DenseNet-169
        backbone.classifier = nn.Identity()
        self.backbone = backbone

        self.head = nn.Sequential(
            nn.Dropout(p=dropout),
            nn.Linear(self.feature_dim, 1),
        )

    def extract_view_embeddings(
        self,
        views: torch.Tensor,
        view_mask: Optional[torch.Tensor] = None,
    ) -> torch.Tensor:
        """
        Extracts per-view embeddings while ensuring padded views never enter BatchNorm.

        Args:
            views: [B, K, C, H, W]
            view_mask: optional boolean tensor [B, K] (True = valid view, False = padding)
        Returns:
            embeddings: [B, K, D]
        """
        b, k, c, h, w = views.shape
        flat_views = views.reshape(b * k, c, h, w)

        if view_mask is None:
            flat_embeddings = self.backbone(flat_views)
            return flat_embeddings.view(b, k, self.feature_dim)

        if view_mask.shape != (b, k):
            raise ValueError(
                f"view_mask shape {tuple(view_mask.shape)} does not match views batch/k {(b, k)}."
            )
        if (view_mask.sum(dim=1) == 0).any():
            raise ValueError("Each study must contain at least one valid view (found study with 0 valid views).")

        flat_mask = view_mask.reshape(-1).bool()
        valid_views = flat_views[flat_mask]
        valid_embeddings = self.backbone(valid_views)  # [N_valid, D]

        embeddings = valid_embeddings.new_zeros((b * k, self.feature_dim))
        embeddings[flat_mask] = valid_embeddings
        return embeddings.view(b, k, self.feature_dim)

    def forward(
        self,
        views: torch.Tensor,
        view_mask: Optional[torch.Tensor] = None,
    ) -> torch.Tensor:
        """
        Args:
            views: [B, K, C, H, W]
            view_mask: optional boolean tensor [B, K] (True = valid view, False = padding)
        Returns:
            logits: [B] study-level raw logits
        """
        b = views.shape[0]
        embeddings = self.extract_view_embeddings(views, view_mask=view_mask)  # [B, K, D]

        if view_mask is None:
            pooled = embeddings.mean(dim=1)  # [B, D]
        else:
            mask_f = view_mask.to(dtype=embeddings.dtype).unsqueeze(-1)  # [B, K, 1]
            counts = mask_f.sum(dim=1).clamp(min=1.0)  # [B, 1]
            pooled = (embeddings * mask_f).sum(dim=1) / counts  # [B, D]

        logits = self.head(pooled).squeeze(-1)  # [B]
        if logits.ndim == 0 and b == 1:
            logits = logits.unsqueeze(0)
        return logits

