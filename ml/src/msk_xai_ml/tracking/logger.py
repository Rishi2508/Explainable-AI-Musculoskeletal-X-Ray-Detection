"""Structured JSON/CSV experiment logger (no external server required)."""

from __future__ import annotations

import csv
import json
from pathlib import Path
from typing import Any, Dict, List

import yaml


class ExperimentLogger:
    """Writes config snapshots, per-epoch training history, and evaluation metrics."""

    def __init__(self, run_dir: str | Path) -> None:
        self.run_dir = Path(run_dir)
        self.run_dir.mkdir(parents=True, exist_ok=True)
        self.history: List[Dict[str, Any]] = []

    def save_config(self, config_dict: Dict[str, Any]) -> Path:
        path = self.run_dir / "config.yaml"
        with path.open("w", encoding="utf-8") as f:
            yaml.safe_dump(config_dict, f, sort_keys=False)
        return path

    def set_history(self, history: List[Dict[str, Any]]) -> None:
        self.history = list(history)
        self._flush_history()

    def log_epoch(self, record: Dict[str, Any]) -> None:
        self.history.append(record)
        self._flush_history()

    def _flush_history(self) -> None:
        if not self.history:
            return
        json_path = self.run_dir / "history.json"
        with json_path.open("w", encoding="utf-8") as f:
            json.dump(self.history, f, indent=2)

        csv_path = self.run_dir / "history.csv"
        fieldnames = list(self.history[0].keys())
        with csv_path.open("w", encoding="utf-8", newline="") as f:
            writer = csv.DictWriter(f, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(self.history)

    def save_metrics(self, name: str, metrics: Dict[str, Any]) -> Path:
        path = self.run_dir / f"{name}.json"
        with path.open("w", encoding="utf-8") as f:
            json.dump(metrics, f, indent=2)
        return path

