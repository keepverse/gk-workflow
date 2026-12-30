#!/usr/bin/env python3
"""Unit tests for build_test_map pure parsing/join logic.

Run from tools/test-map:
    python -m unittest discover -s tests -v
or directly:
    python tests/test_build_map.py
"""
from __future__ import annotations

import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import build_test_map as bm  # noqa: E402


class DurationParsingTests(unittest.TestCase):
    def test_human_minutes_seconds(self) -> None:
        self.assertAlmostEqual(bm.parse_human_duration("14 m 12 s"), 14 * 60 + 12)
        self.assertAlmostEqual(bm.parse_human_duration("9 m 35 s"), 9 * 60 + 35)

    def test_human_milliseconds_and_seconds(self) -> None:
        self.assertAlmostEqual(bm.parse_human_duration("694 ms"), 0.694)
        self.assertAlmostEqual(bm.parse_human_duration("11 s"), 11.0)
        self.assertIsNone(bm.parse_human_duration(None))

    def test_clock_duration(self) -> None:
        self.assertAlmostEqual(bm.parse_clock_duration("00:11:37.5400000"), 11 * 60 + 37.54)
        self.assertAlmostEqual(bm.parse_clock_duration("02:59:00"), 2 * 3600 + 59 * 60)
        self.assertIsNone(bm.parse_clock_duration(""))


class ConsoleLogTests(unittest.TestCase):
    def test_marker_and_summary_join(self) -> None:
        text = (
            "=== tests/FusionRpg.Guard.Tests/FusionRpg.Guard.Tests.csproj\n"
            "Failed!  - Failed:    11, Passed:   729, Skipped:     0, Total:   740, "
            "Duration: 9 m 35 s - FusionRpg.Guard.Tests.dll (net8.0)\n"
            "=== tests/FusionRpg.Core.Aura.Tests/FusionRpg.Core.Aura.Tests.csproj\n"
            "Passed!  - Failed:     0, Passed:    30, Skipped:     0, Total:    30, "
            "Duration: 518 ms - FusionRpg.Core.Aura.Tests.dll (net8.0)\n"
        )
        with tempfile.TemporaryDirectory() as td:
            log = Path(td) / "run.log"
            log.write_text(text, encoding="utf-8")
            rows = bm.parse_console_log(log, "run.log")
        self.assertEqual([r.project for r in rows], ["FusionRpg.Guard.Tests", "FusionRpg.Core.Aura.Tests"])
        guard = rows[0]
        self.assertEqual((guard.failed, guard.passed, guard.total), (11, 729, 740))
        self.assertAlmostEqual(guard.duration_s, 9 * 60 + 35)
        self.assertTrue(guard.marker_path.endswith("FusionRpg.Guard.Tests.csproj"))
        aura = rows[1]
        self.assertAlmostEqual(aura.duration_s, 0.518)


TRX_SAMPLE = """<?xml version="1.0" encoding="utf-8"?>
<TestRun xmlns="http://microsoft.com/schemas/VisualStudio/TeamTest/2010">
  <Times start="2026-09-30T20:11:08.8684072+07:00" finish="2026-09-30T20:11:57.3660245+07:00" />
  <Results>
    <UnitTestResult testId="t1" testName="Ns.Cls.One" outcome="Passed" duration="00:00:01.5000000" />
    <UnitTestResult testId="t2" testName="Ns.Cls.Two" outcome="Failed" duration="00:00:02.2500000" />
  </Results>
  <TestDefinitions>
    <UnitTest id="t1" name="Ns.Cls.One">
      <TestMethod className="Ns.Cls" name="One" />
    </UnitTest>
    <UnitTest id="t2" name="Ns.Cls.Two">
      <TestMethod className="Ns.Cls" name="Two" />
    </UnitTest>
  </TestDefinitions>
</TestRun>
"""


class TrxParsingTests(unittest.TestCase):
    def test_parse_cases_classes_and_wall(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            trx = Path(td) / "sample.trx"
            trx.write_text(TRX_SAMPLE, encoding="utf-8")
            report = bm.parse_trx(trx, "sample.trx")
        self.assertEqual(len(report.cases), 2)
        self.assertEqual(report.outcomes, {"Passed": 1, "Failed": 1})
        self.assertAlmostEqual(report.summed_duration_s, 3.75)
        self.assertAlmostEqual(report.run_wall_s, 48.4976173, places=2)
        classes = report.class_aggregates()
        self.assertEqual(len(classes), 1)
        self.assertEqual(classes[0]["class"], "Ns.Cls")
        self.assertEqual(classes[0]["cases"], 2)
        self.assertEqual(classes[0]["failed"], 1)


class BoundaryIndexTests(unittest.TestCase):
    def test_group_and_single_targets_resolve_to_csproj(self) -> None:
        registry = {
            "projects": {
                "core": ["tests/A.Tests/A.Tests.csproj", "tests/B.Tests/B.Tests.csproj"],
                "guard": "tests/G.Tests/G.Tests.csproj",
                "seedsmith": ["tools/seedsmith"],
            },
            "boundaries": [
                {"id": "b1", "level": "module", "project": "core"},
                {"id": "b2", "level": "focused", "project": "core"},
                {"id": "b3", "level": "module", "project": "guard"},
                {"id": "b4", "level": "module", "project": "seedsmith"},
                {"id": "b5", "level": "focused",
                 "project": "tests/A.Tests/A.Tests.csproj"},
            ],
        }
        index = bm.build_boundary_index(registry)
        a = index["tests/A.Tests/A.Tests.csproj"]
        self.assertEqual(a["boundaryIds"], ["b1", "b2", "b5"])
        self.assertEqual(a["levels"], {"module": 1, "focused": 2})
        self.assertEqual(a["groupTargets"], {"core"})
        g = index["tests/G.Tests/G.Tests.csproj"]
        self.assertEqual(g["boundaryIds"], ["b3"])
        # Non-dotnet targets create no csproj row.
        self.assertNotIn("tools/seedsmith", index)

    def test_real_registry_shape_loads(self) -> None:
        # Structural guard against schema drift in the live registry.
        root = Path(__file__).resolve().parents[3]
        registry_path = root / "gk-core" / "scripts" / "verification-boundaries.v1.json"
        if not registry_path.is_file():
            self.skipTest("live gk-core registry not present")
        registry = json.loads(registry_path.read_text(encoding="utf-8"))
        index = bm.build_boundary_index(registry)
        self.assertGreater(len(index), 50)
        core_group = registry["projects"]["core"]
        self.assertGreater(len(core_group), 60)


if __name__ == "__main__":
    unittest.main(verbosity=2)
