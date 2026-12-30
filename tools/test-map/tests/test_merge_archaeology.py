#!/usr/bin/env python3
"""Tests for tools/test-map/merge_archaeology.py."""
from __future__ import annotations

import importlib.util
import json
import sys
import tempfile
import unittest
from pathlib import Path

MODULE_PATH = Path(__file__).resolve().parents[1] / "merge_archaeology.py"
_LOAD = "_merge_archaeology_impl"
spec = importlib.util.spec_from_file_location(_LOAD, MODULE_PATH)
assert spec and spec.loader
ma = importlib.util.module_from_spec(spec)
sys.modules[_LOAD] = ma
spec.loader.exec_module(ma)


def _row(**over):
    row = {
        "project": "FusionRpg.Data.Tests",
        "class": "FusionRpg.Data.Tests.ExpeditionStoreTests",
        "file": "gk-core/tests/FusionRpg.Data.Tests/ExpeditionStoreTests.cs",
        "cases": 13,
        "cost": {"trxSummedS": 436.1, "source": "trx-contended"},
        "layer": "L3-integration",
        "species": "store-behavior",
        "contracts": ["save-ledger"],
        "value": "critical",
        "overlapWith": [],
        "fixtureShape": "in-memory",
        "action": "keep",
        "tier": "dev-module",
        "rationale": "protects expedition ledger transitions",
        "confidence": "high",
    }
    row.update(over)
    return row


class NormalizeTests(unittest.TestCase):
    def test_valid_row_passes(self) -> None:
        n = ma.normalize_class(_row(), "wave-a")
        self.assertEqual(n["action"], "keep")
        self.assertEqual(n["value"], "critical")
        self.assertEqual(n["wave"], "wave-a")
        self.assertEqual(n["cost"]["trxSummedS"], 436.1)

    def test_invalid_enums_fall_back(self) -> None:
        n = ma.normalize_class(_row(action="delete-it", value="meh", layer="weird"), "w")
        self.assertEqual(n["action"], "quarantine")
        self.assertEqual(n["value"], "unknown")
        self.assertEqual(n["layer"], "weird")  # unknown layer string preserved, not in fixed set

    def test_scalar_contract_wrapped(self) -> None:
        n = ma.normalize_class(_row(contracts="one-contract"), "w")
        self.assertEqual(n["contracts"], ["one-contract"])


class MergeTests(unittest.TestCase):
    def test_dedupe_across_waves(self) -> None:
        waves = [
            ("a-wave-1", {"wave": "a", "classes": [_row()]}),
            ("b-wave-2", {"wave": "b", "classes": [_row(rationale="second copy")]}),
        ]
        reg = ma.build_register(waves)
        self.assertEqual(len(reg["classes"]), 1)
        self.assertEqual(reg["waveCount"], 2)

    def test_report_contains_sections_and_row(self) -> None:
        reg = ma.build_register([("w", {"classes": [
            _row(),
            _row(**{"class": "FusionRpg.Data.Tests.OldTests", "action": "retire",
                    "value": "obsolete", "rationale": "contract removed in ADR-x"}),
        ]})])
        md = ma.render_report(reg)
        self.assertIn("Test Archaeology Report", md)
        self.assertIn("ExpeditionStoreTests", md)
        self.assertIn("Retirement candidates", md)
        self.assertIn("OldTests", md)


class LoadWavesTests(unittest.TestCase):
    def test_missing_dir_refuses(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            with self.assertRaises(FileNotFoundError):
                ma.load_waves(Path(td) / "nope")

    def test_loads_wave_files(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            d = Path(td)
            (d / "data-wave-a.json").write_text(
                json.dumps({"wave": "data", "classes": [_row()]}), encoding="utf-8")
            waves = ma.load_waves(d)
            self.assertEqual(len(waves), 1)
            self.assertEqual(waves[0][1]["wave"], "data")


if __name__ == "__main__":
    unittest.main(verbosity=2)
