#!/usr/bin/env python3
"""Merge Test Archaeology wave reports into the committed register and markdown report.

Input:  tasks/reports/test-case-map/archaeology/*-wave-*.json
        Each wave: {"wave": ..., "classes": [ {charter fields...} ], "summary": {...}}
Output: docs/testing/test-case-map/test-archaeology.v1.json   (committed register)
        tasks/reports/test-case-map/archaeology/test-archaeology-report.md

The tool is a deterministic merger/reporter. It does not classify tests itself and
never edits gk-core. Missing optional fields are normalised to explicit empty values so
the register has one shape. No network/subprocess; a missing input directory or no wave
files is a named refusal (exit 2).
"""
from __future__ import annotations

import argparse
import json
import sys
from collections import Counter
from pathlib import Path
from typing import Any

TOOL_ID = "merge-archaeology"
EXIT_OK = 0
EXIT_REFUSED = 2

VALID_VALUE = {"critical", "contract", "regression", "feature", "duplicate",
                "redundant", "invalid", "obsolete", "unknown"}
VALID_ACTION = {"keep", "speedup", "merge", "move-tier", "rewrite",
                "quarantine", "retire", "known-red"}
VALID_LAYER = {"L0-static", "L1-unit", "L2-contract", "L3-integration", "L4-e2e"}


def _as_list(value: Any) -> list[Any]:
    if value is None:
        return []
    if isinstance(value, list):
        return value
    return [value]


def normalize_class(row: dict[str, Any], wave: str) -> dict[str, Any]:
    value = str(row.get("value", "unknown")).strip().lower()
    action = str(row.get("action", "quarantine")).strip().lower()
    layer = str(row.get("layer", "unknown")).strip()
    cost = row.get("cost") if isinstance(row.get("cost"), dict) else {}
    return {
        "project": str(row.get("project", "unknown")),
        "class": str(row.get("class", row.get("className", "unknown"))),
        "file": str(row.get("file", "")),
        "cases": row.get("cases"),
        "cost": {
            "trxSummedS": cost.get("trxSummedS", row.get("trxSummedS")),
            "isolatedS": cost.get("isolatedS"),
            "source": cost.get("source", row.get("costSource", "unknown")),
        },
        "layer": layer if layer in VALID_LAYER else (layer or "unknown"),
        "species": str(row.get("species", "")),
        "contracts": [str(c) for c in _as_list(row.get("contracts"))],
        "value": value if value in VALID_VALUE else "unknown",
        "overlapWith": [str(c) for c in _as_list(row.get("overlapWith"))],
        "fixtureShape": str(row.get("fixtureShape", "")),
        "action": action if action in VALID_ACTION else "quarantine",
        "tier": str(row.get("tier", "")),
        "rationale": str(row.get("rationale", "")).strip(),
        "confidence": str(row.get("confidence", "low")).strip().lower(),
        "owner": row.get("owner"),
        "reviewedBy": row.get("reviewedBy", wave),
        "wave": wave,
    }


def load_waves(arch_dir: Path) -> list[tuple[str, dict[str, Any]]]:
    if not arch_dir.is_dir():
        raise FileNotFoundError(f"archaeology directory not found: {arch_dir}")
    waves: list[tuple[str, dict[str, Any]]] = []
    for path in sorted(arch_dir.glob("*-wave-*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        waves.append((path.stem, data))
    if not waves:
        raise FileNotFoundError(f"no *-wave-*.json files in {arch_dir}")
    return waves


def build_register(waves: list[tuple[str, dict[str, Any]]]) -> dict[str, Any]:
    classes: list[dict[str, Any]] = []
    seen: set[tuple[str, str]] = set()
    for wave_name, data in waves:
        wave_id = str(data.get("wave", wave_name))
        for row in data.get("classes", []):
            if not isinstance(row, dict):
                continue
            norm = normalize_class(row, wave_id)
            key = (norm["project"], norm["class"])
            if key in seen:
                continue
            seen.add(key)
            classes.append(norm)
    return {
        "schemaVersion": 1,
        "scope": "gk-core",
        "method": "read-only class-first archaeology; cost source labeled per row",
        "waveCount": len(waves),
        "classes": classes,
        "caseOverrides": [],
    }


def _table(rows: list[dict[str, Any]], limit: int = 40) -> list[str]:
    lines = ["| Project | Class | Cases | Action | Value | Conf. | Why |",
             "|---|---|---:|---|---|---|---|"]
    for c in rows[:limit]:
        why = c["rationale"].replace("|", "\\|").replace("\n", " ")[:180]
        lines.append(
            f"| `{c['project'].replace('FusionRpg.', '')}` | `{c['class'].split('.')[-1]}` "
            f"| {c['cases'] if c['cases'] is not None else '—'} | **{c['action']}** "
            f"| {c['value']} | {c['confidence']} | {why} |"
        )
    return lines


def render_report(register: dict[str, Any]) -> str:
    classes = register["classes"]
    by_action = Counter(c["action"] for c in classes)
    by_value = Counter(c["value"] for c in classes)
    by_layer = Counter(c["layer"] for c in classes)
    by_species = Counter(c["species"] for c in classes if c["species"])

    def where(action: str) -> list[dict[str, Any]]:
        return sorted((c for c in classes if c["action"] == action),
                      key=lambda c: (c["confidence"] != "high", -(c["cases"] or 0)))

    lines = [
        "# Test Archaeology Report — gk-core (Wave A merge)",
        "",
        f"Classes classified: **{len(classes)}** across {register['waveCount']} wave(s).",
        "This is a proposal register: no test was deleted or modified by the archaeology program.",
        "",
        "## Counts",
        "",
        "| Dimension | Distribution |",
        "|---|---|",
        f"| Action | {dict(by_action.most_common())} |",
        f"| Value | {dict(by_value.most_common())} |",
        f"| Layer | {dict(by_layer.most_common())} |",
        f"| Species | {dict(by_species.most_common())} |",
        "",
        "## Retirement candidates (evidence-gated; owner approval required)",
        "",
    ]
    lines += _table(where("retire"))
    lines += ["", "## Merge candidates", ""] + _table(where("merge"))
    lines += ["", "## Quarantine candidates (unknown/flaky — never silent delete)", ""] + _table(where("quarantine"))
    lines += ["", "## Speedup candidates (fixture/substrate/process reuse)", ""] + _table(where("speedup"))
    lines += ["", "## Move-tier candidates (Heavy / DiskSemantics / regression plane)", ""] + _table(where("move-tier"))
    lines += ["", "## Rewrite candidates (implementation-coupled/invalid)", ""] + _table(where("rewrite"))
    lines += ["", "## Keep (sample, highest-case critical/contract)", ""]
    keep = sorted((c for c in classes if c["action"] == "keep"),
                  key=lambda c: -(c["cases"] or 0))
    lines += _table(keep)
    lines += [""]
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    root_default = Path(__file__).resolve().parents[2]
    ap.add_argument("--root", type=Path, default=root_default)
    ap.add_argument("--arch-dir", type=Path, default=None)
    ap.add_argument("--register", type=Path, default=None)
    ap.add_argument("--report", type=Path, default=None)
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args(argv)

    root = args.root.resolve()
    arch_dir = (args.arch_dir or root / "tasks" / "reports" / "test-case-map" / "archaeology").resolve()
    register_path = (args.register or root / "docs" / "testing" / "test-case-map" / "test-archaeology.v1.json").resolve()
    report_path = (args.report or arch_dir / "test-archaeology-report.md").resolve()

    try:
        waves = load_waves(arch_dir)
        register = build_register(waves)
    except (FileNotFoundError, json.JSONDecodeError) as exc:
        print(f"MERGE-ARCHAEOLOGY REFUSED: {exc}", file=sys.stderr)
        return EXIT_REFUSED

    register_path.parent.mkdir(parents=True, exist_ok=True)
    register_path.write_text(json.dumps(register, indent=2, ensure_ascii=False) + "\n",
                             encoding="utf-8", newline="\n")
    report_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.write_text(render_report(register), encoding="utf-8", newline="\n")

    summary = {
        "tool": TOOL_ID,
        "classes": len(register["classes"]),
        "waves": [name for name, _ in waves],
        "register": str(register_path),
        "report": str(report_path),
        "byAction": dict(Counter(c["action"] for c in register["classes"])),
    }
    if args.json:
        print(json.dumps(summary, indent=2))
    else:
        print(f"[{TOOL_ID}] classes={summary['classes']} actions={summary['byAction']}")
        print(f"register: {register_path}")
        print(f"report:   {report_path}")
    return EXIT_OK


if __name__ == "__main__":
    raise SystemExit(main())
