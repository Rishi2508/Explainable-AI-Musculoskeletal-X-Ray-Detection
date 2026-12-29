"""Tests for DenseNet169Baseline architecture, valid-only backbone forward, and gradients."""

import pytest
import torch

from msk_xai_ml.models.densenet_baseline import DenseNet169Baseline


def test_only_valid_images_reach_backbone_and_output_shape():
    model = DenseNet169Baseline(pretrained=False, dropout=0.0)
    model.eval()

    seen_batch_sizes = []
    orig_backbone = model.backbone

    def wrapped_backbone(x: torch.Tensor) -> torch.Tensor:
        seen_batch_sizes.append(x.shape[0])
        return orig_backbone(x)

    model.backbone = wrapped_backbone  # type: ignore[assignment]

    # Batch of 2 studies: study 0 has 3 valid views, study 1 has 1 valid view -> 4 valid total
    views = torch.randn(2, 3, 3, 64, 64)
    mask = torch.tensor(
        [
            [True, True, True],
            [True, False, False],
        ],
        dtype=torch.bool,
    )

    with torch.no_grad():
        logits = model(views, view_mask=mask)

    assert logits.shape == (2,)
    assert seen_batch_sizes == [4]  # Padded views (2 of 6) never reached backbone

    # Perturbing padded views must produce identical outputs
    views_perturbed = views.clone()
    views_perturbed[1, 1:] = torch.randn(2, 3, 64, 64) * 100.0
    with torch.no_grad():
        logits_perturbed = model(views_perturbed, view_mask=mask)
    assert torch.allclose(logits, logits_perturbed, atol=1e-6)


def test_gradients_flow_through_valid_views_only():
    model = DenseNet169Baseline(pretrained=False, dropout=0.0)
    model.train()

    views = torch.randn(2, 3, 3, 64, 64, requires_grad=True)
    mask = torch.tensor(
        [
            [True, True, False],
            [True, False, False],
        ],
        dtype=torch.bool,
    )

    logits = model(views, view_mask=mask)
    loss = logits.sum()
    loss.backward()

    assert views.grad is not None
    # Valid positions receive non-zero gradients; padded positions receive exact zero
    assert views.grad[0, 0].abs().sum() > 0
    assert views.grad[0, 1].abs().sum() > 0
    assert views.grad[1, 0].abs().sum() > 0
    assert torch.equal(views.grad[0, 2], torch.zeros_like(views.grad[0, 2]))
    assert torch.equal(views.grad[1, 1:], torch.zeros_like(views.grad[1, 1:]))

    # Model head parameters receive gradients
    head_grads = [p.grad for p in model.head.parameters() if p.requires_grad]
    assert all(g is not None and g.abs().sum() > 0 for g in head_grads)


def test_zero_valid_views_raises():
    model = DenseNet169Baseline(pretrained=False, dropout=0.0)
    views = torch.randn(2, 2, 3, 64, 64)
    bad_mask = torch.tensor([[True, False], [False, False]], dtype=torch.bool)
    with pytest.raises(ValueError, match="at least one valid view"):
        _ = model(views, view_mask=bad_mask)
