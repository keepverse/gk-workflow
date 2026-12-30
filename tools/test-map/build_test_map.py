#!/usr/bin/env python3
"""Build the gk-core test-case map from evidence already on disk.

The map joins four existing sources; this tool owns no test decisions:

1. Test projects on disk (``gk-core/tests/**/*.Tests.csproj`` and
   ``gk-core/tools/**/*.Tests.csproj``) plus static ``[Fact]``/``[Theory]`` markers.
2. The newest TRX file per project (per-case name/outcome/duration, class
   aggregation, run wall from ``/TestRun/Times``).
3. Console summary logs (``Passed!/Failed! ... Total: N, Duration: ...``),
   including agent-loop logs that carry ``=== path.csproj`` markers.
4. The verification boundary registry and the Core split manifest, so every
   project row shows how ``verify-change.py`` currently selects it.

This is deliberately READ-ONLY against gk-core. It writes generated reports into
the workspace report/docs directories given on the command line.

Measurement caveat (see docs/contributing/test-burden-audit.md §0): per-case TRX
durations from a full parallel Data.Tests run absorb contention (53x-230x
inflation). This tool keeps them but marks the project's duration trust. TRX
durations are ranking hints, never isolated cost.

Tool discipline: no network and no subprocess calls, so there is no external-call
timeout to set. Precondition failures are named refusals with exit code 2.
Machine output is available with ``--json``.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import sys
import xml.etree.ElementTree as ET
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any, Iterable

TOOL_ID = "build-test-map"
EXIT_OK = 0
EXIT_FAILED = 1
EXIT_REFUSED = 2

TRX_NS = "{http://microsoft.com/schemas/VisualStudio/TeamTest/2010}"

# Projects whose TRX per-case durations are known to be misleading as cost.
DURATION_TRUST: dict[str, str] = {
    "FusionRpg.Data.Tests": (
        "contended: in-process SQLite memory-VFS serializes opens and full-suite "
        "TRX durations showed 53x-230x inflation (test-burden-audit.md §0)"
    ),
    "FusionRpg.Guard.Tests": (
        "subprocess-heavy: cases spawn python/dotnet guard processes; per-case wall "
        "includes child waits and parallel contention"
    ),
    "FusionRpg.E2E.Tests": (
        "process-host-heavy: cases boot real server/process hosts; per-case wall is "
        "host startup plus scenario"
    ),
}
DEFAULT_TRUST = "normal: no documented contention caveat"

FACT_RE = re.compile(r"\[\s*Fact\b")
THEORY_RE = re.compile(r"\[\s*Theory\b")
OTHER_MARKER_RE = re.compile(r"\[\s*(?:Test|TestCase|TestMethod)\b")
SUMMARY_RE = re.compile(
    r"(?P<verdict>Passed|Failed)!\s+-\s+"
    r"Failed:\s*(?P<failed>\d+),\s*"
    r"Passed:\s*(?P<passed>\d+),\s*"
    r"Skipped:\s*(?P<skipped>\d+),\s*"
    r"Total:\s*(?P<total>\d+),\s*"
    r"Duration:\s*(?P<duration>.+?)\s*-\s*"
    r"(?P<dll>[\w.]+)\.dll",
)
MARKER_RE = re.compile(r"^===\s*(?P<path>\S+\.csproj)\s*$")
DURATION_TOKEN_RE = re.compile(r"(\d+(?:\.\d+)?)\s*(ms|minutes?|mins?|m|seconds?|secs?|s)\b", re.IGNORECASE)


def refuse(code: str, message: str) -> "RuntimeError":
    """Build the standard named-refusal error (caller exits 2)."""
    return RuntimeError(f"REFUSAL: {code} — {message}")


def parse_clock_duration(value: str | None) -> float | None:
    """Parse an xUnit/TRX clock duration ``HH:MM:SS.fffffff`` into seconds."""
    if not value:
        return None
    parts = value.strip().split(":")
    try:
        if len(parts) == 3:
            h, m, s = parts
            return int(h) * 3600 + int(m) * 60 + float(s)
        if len(parts) == 2:
            m, s = parts
            return int(m) * 60 + float(s)
        return float(parts[0])
    except (ValueError, IndexError):
        return None


def parse_human_duration(value: str | None) -> float | None:
    """Parse xUnit console durations like ``14 m 12 s`` or ``694 ms``."""
    if not value:
        return None
    total = 0.0
    matched = False
    for number, unit in DURATION_TOKEN_RE.findall(value):
        n = float(number)
        u = unit.lower()
        if u == "ms":
            total += n / 1000.0
        elif u.startswith("m"):
            total += n * 60.0
        else:
            total += n
        matched = True
    return total if matched else None


def parse_iso(value: str | None) -> dt.datetime | None:
    if not value:
        return None
    try:
        return dt.datetime.fromisoformat(value)
    except ValueError:
        return None


@dataclass
class CaseRecord:
    test_id: str
    name: str
    class_name: str
    outcome: str
    duration_s: float | None


@dataclass
class TrxReport:
    path: str
    start: str | None
    finish: str | None
    run_wall_s: float | None
    cases: list[CaseRecord] = field(default_factory=list)

    @property
    def outcomes(self) -> dict[str, int]:
        counts: dict[str, int] = {}
        for c in self.cases:
            counts[c.outcome] = counts.get(c.outcome, 0) + 1
        return counts

    @property
    def summed_duration_s(self) -> float:
        return sum(c.duration_s or 0.0 for c in self.cases)

    def class_aggregates(self) -> list[dict[str, Any]]:
        agg: dict[str, dict[str, Any]] = {}
        for c in self.cases:
            row = agg.setdefault(c.class_name, {"class": c.class_name, "durationS": 0.0, "cases": 0, "failed": 0})
            row["durationS"] += c.duration_s or 0.0
            row["cases"] += 1
            if c.outcome == "Failed":
                row["failed"] += 1
        return sorted(agg.values(), key=lambda r: r["durationS"], reverse=True)


def parse_trx(path: Path, rel_path: str) -> TrxReport:
    """Parse one TRX with iterparse; only result/definition elements are kept."""
    test_classes: dict[str, str] = {}
    results: list[tuple[str, str, str, str | None]] = []
    start = finish = None
    for _event, elem in ET.iterparse(path, events=("end",)):
        tag = elem.tag
        if tag == f"{TRX_NS}Times":
            start = elem.get("start")
            finish = elem.get("finish")
        elif tag == f"{TRX_NS}UnitTest":
            test_id = elem.get("id", "")
            method = elem.find(f"{TRX_NS}TestMethod")
            if method is not None:
                test_classes[test_id] = method.get("className", "")
        elif tag == f"{TRX_NS}UnitTestResult":
            results.append((
                elem.get("testId", ""),
                elem.get("testName", "?"),
                elem.get("outcome", "?"),
                elem.get("duration"),
            ))
        if tag in (f"{TRX_NS}UnitTest", f"{TRX_NS}UnitTestResult", f"{TRX_NS}Times"):
            elem.clear()

    cases: list[CaseRecord] = []
    for test_id, name, outcome, duration in results:
        class_name = test_classes.get(test_id)
        if not class_name:
            # Fallback: xUnit display names are Namespace.Class.Method.
            class_name = name.rsplit(".", 1)[0] if "." in name else name
        cases.append(CaseRecord(
            test_id=test_id,
            name=name,
            class_name=class_name,
            outcome=outcome,
            duration_s=parse_clock_duration(duration),
        ))

    wall = None
    s, f = parse_iso(start), parse_iso(finish)
    if s and f:
        wall = max(0.0, (f - s).total_seconds())
    return TrxReport(path=rel_path, start=start, finish=finish, run_wall_s=wall, cases=cases)


@dataclass
class ConsoleAssembly:
    project: str
    dll: str
    verdict: str
    total: int
    passed: int
    failed: int
    skipped: int
    duration_s: float | None
    source: str
    marker_path: str | None = None


def parse_console_log(path: Path, rel_source: str) -> list[ConsoleAssembly]:
    """Parse dotnet console summary lines, optionally scoped by === markers."""
    current_marker: str | None = None
    out: list[ConsoleAssembly] = []
    for raw in path.read_text(encoding="utf-8", errors="replace").splitlines():
        marker = MARKER_RE.match(raw.strip())
        if marker:
            current_marker = marker.group("path").replace("\\", "/")
            continue
        m = SUMMARY_RE.search(raw)
        if not m:
            continue
        dll = m.group("dll")
        project = dll  # e.g. FusionRpg.Guard.Tests
        out.append(ConsoleAssembly(
            project=project,
            dll=dll,
            verdict=m.group("verdict"),
            total=int(m.group("total")),
            passed=int(m.group("passed")),
            failed=int(m.group("failed")),
            skipped=int(m.group("skipped")),
            duration_s=parse_human_duration(m.group("duration")),
            source=rel_source,
            marker_path=current_marker,
        ))
    return out


def count_static_markers(project_dir: Path) -> dict[str, int]:
    counts = {"fact": 0, "theory": 0, "otherMarker": 0, "csFiles": 0}
    for cs in project_dir.rglob("*.cs"):
        if "bin" in cs.parts or "obj" in cs.parts:
            continue
        counts["csFiles"] += 1
        text = cs.read_text(encoding="utf-8", errors="replace")
        counts["fact"] += len(FACT_RE.findall(text))
        counts["theory"] += len(THEORY_RE.findall(text))
        counts["otherMarker"] += len(OTHER_MARKER_RE.findall(text))
    counts["markers"] = counts["fact"] + counts["theory"] + counts["otherMarker"]
    return counts


def discover_projects(core_root: Path) -> list[Path]:
    paths: list[Path] = []
    for base in ("tests", "tools"):
        root = core_root / base
        if not root.is_dir():
            continue
        paths.extend(p for p in root.rglob("*.Tests.csproj") if "bin" not in p.parts and "obj" not in p.parts)
    return sorted(set(paths))


def load_json(path: Path, code: str) -> dict[str, Any]:
    if not path.is_file():
        raise refuse(code, f"required file not found: {path}")
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        raise refuse(code, f"invalid JSON in {path}: {exc}") from exc


def build_boundary_index(registry: dict[str, Any]) -> dict[str, dict[str, Any]]:
    """Map each csproj rel path -> the boundaries that select it."""
    projects = registry.get("projects", {})
    groups: dict[str, list[str]] = {}
    for key, value in projects.items():
        if isinstance(value, list):
            groups[key] = [v.replace("\\", "/") for v in value]
        elif isinstance(value, str):
            groups[key] = [value.replace("\\", "/")]

    index: dict[str, dict[str, Any]] = {}

    def ensure(csproj: str) -> dict[str, Any]:
        return index.setdefault(csproj, {"boundaryIds": [], "levels": {}, "groupTargets": set()})

    for boundary in registry.get("boundaries", []):
        target = boundary.get("project")
        if not target:
            continue
        level = str(boundary.get("level", "unknown"))
        bid = str(boundary.get("id", "?"))
        members = groups.get(target)
        if members is None and isinstance(target, str) and target.endswith(".csproj"):
            members = [target.replace("\\", "/")]
        if not members:
            # Non-dotnet targets (seedsmith/python/gen checks) are not project rows.
            continue
        for csproj in members:
            if not csproj.endswith(".csproj"):
                continue
            row = ensure(csproj)
            row["boundaryIds"].append(bid)
            row["levels"][level] = row["levels"].get(level, 0) + 1
            # Only registry group keys are group memberships; a direct csproj
            # target is a focused owner, not a group.
            if target in groups:
                row["groupTargets"].add(target)

    # Sets are not JSON serializable; callers convert via project_row.
    return index


def load_manifest_includes(manifest: dict[str, Any]) -> dict[str, int]:
    out: dict[str, int] = {}
    for project in manifest.get("projects", []):
        name = project.get("name")
        includes = project.get("include", [])
        if name:
            out[name] = len(includes)
    return out


def newest_trx(project_dir: Path) -> Path | None:
    results = project_dir / "TestResults"
    if not results.is_dir():
        return None
    trx = [p for p in results.rglob("*.trx") if p.is_file()]
    if not trx:
        return None
    return max(trx, key=lambda p: p.stat().st_mtime)


def rel_forward(path: Path, root: Path) -> str:
    return path.relative_to(root).as_posix()


def build_map(workspace_root: Path, core_root: Path, console_logs: list[Path]) -> dict[str, Any]:
    tests_dir = core_root / "tests"
    if not tests_dir.is_dir():
        raise refuse("TESTS-DIR-MISSING", f"no tests directory under core root: {core_root}")
    registry_path = core_root / "scripts" / "verification-boundaries.v1.json"
    manifest_path = core_root / "tests" / "core-test-projects.v1.json"
    registry = load_json(registry_path, "REGISTRY-MISSING")
    manifest = load_json(manifest_path, "MANIFEST-MISSING")
    boundary_index = build_boundary_index(registry)
    manifest_includes = load_manifest_includes(manifest)

    console: dict[str, ConsoleAssembly] = {}
    console_sources: list[str] = []
    for log in console_logs:
        if not log.is_file():
            raise refuse("CONSOLE-LOG-MISSING", f"console log not found: {log}")
        console_sources.append(rel_forward(log, workspace_root))
        for assembly in parse_console_log(log, rel_forward(log, workspace_root)):
            # Newest log wins if the same project appears twice.
            console[assembly.project] = assembly

    project_rows: list[dict[str, Any]] = []
    all_cases: dict[str, list[dict[str, Any]]] = {}
    global_top_cases: list[dict[str, Any]] = []

    for csproj in discover_projects(core_root):
        project_dir = csproj.parent
        name = csproj.stem  # FusionRpg.X.Tests
        rel_csproj = rel_forward(csproj, core_root)
        static = count_static_markers(project_dir)

        trx_info: dict[str, Any] | None = None
        trx_cases: list[CaseRecord] = []
        trx_path = newest_trx(project_dir)
        if trx_path is not None:
            trx = parse_trx(trx_path, rel_forward(trx_path, workspace_root))
            trx_cases = trx.cases
            trx_info = {
                "file": rel_forward(trx_path, workspace_root),
                "start": trx.start,
                "finish": trx.finish,
                "runWallS": round(trx.run_wall_s, 2) if trx.run_wall_s is not None else None,
                "summedCaseS": round(trx.summed_duration_s, 2),
                "cases": len(trx.cases),
                "outcomes": trx.outcomes,
                "topClasses": [
                    {**row, "durationS": round(row["durationS"], 2)}
                    for row in trx.class_aggregates()[:12]
                ],
            }
            for c in trx.cases:
                global_top_cases.append({
                    "project": name,
                    "class": c.class_name,
                    "name": c.name,
                    "outcome": c.outcome,
                    "durationS": round(c.duration_s or 0.0, 3),
                })
            all_cases[name] = [asdict(c) for c in trx.cases]

        console_row = console.get(name)
        boundary = boundary_index.get(rel_csproj)
        if boundary is None:
            # Registry stores paths relative to gk-core; try the workspace form.
            boundary = boundary_index.get("gk-core/" + rel_csproj)
        boundary_summary = None
        if boundary:
            boundary_summary = {
                "count": len(boundary["boundaryIds"]),
                "levels": boundary["levels"],
                "groups": sorted(boundary["groupTargets"]),
                "sampleIds": boundary["boundaryIds"][:8],
            }

        latest_wall = console_row.duration_s if console_row and console_row.duration_s else (
            trx_info["runWallS"] if trx_info else None
        )
        latest_source = "console-2026-12-30" if console_row else ("trx" if trx_info else None)

        project_rows.append({
            "name": name,
            "csproj": "gk-core/" + rel_csproj,
            "csFiles": static["csFiles"],
            "staticMarkers": static["markers"],
            "factMarkers": static["fact"],
            "theoryMarkers": static["theory"],
            "manifestIncludes": manifest_includes.get(name),
            "inCoreGroup": "core" in (boundary_summary["groups"] if boundary_summary else []),
            "durationTrust": DURATION_TRUST.get(name, DEFAULT_TRUST),
            "latestWallS": round(latest_wall, 2) if latest_wall is not None else None,
            "latestWallSource": latest_source,
            "console": asdict(console_row) if console_row else None,
            "trx": trx_info,
            "boundaries": boundary_summary,
        })

    project_rows.sort(key=lambda r: (r["latestWallS"] or 0.0), reverse=True)
    global_top_cases.sort(key=lambda c: c["durationS"], reverse=True)

    totals = {
        "projects": len(project_rows),
        "staticMarkers": sum(r["staticMarkers"] for r in project_rows),
        "trxProjects": sum(1 for r in project_rows if r["trx"]),
        "trxCases": sum((r["trx"] or {}).get("cases", 0) for r in project_rows),
        "trxFailed": sum((r["trx"] or {}).get("outcomes", {}).get("Failed", 0) for r in project_rows),
        "consoleProjects": sum(1 for r in project_rows if r["console"]),
    }

    return {
        "schemaVersion": 1,
        "generatedAt": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "scope": "gk-core",
        "workspaceRootLabel": "keepverse-root (sibling gk-core checkout)",
        "sources": {
            "registry": "gk-core/scripts/verification-boundaries.v1.json",
            "manifest": "gk-core/tests/core-test-projects.v1.json",
            "consoleLogs": console_sources,
            "trxSelection": "newest *.trx under each project's TestResults/",
        },
        "caveats": [
            "TRX per-case durations are wall time under parallel load; see durationTrust per project.",
            "Static markers count [Fact]/[Theory] attributes, not expanded Theory rows.",
            "Console summaries dated 2026-12-30 are the newest project wall evidence; TRX files are dated 2026-09-30/10-01.",
            "This map is read-only evidence; triage decisions live in test-triage.v1.json (later wave).",
        ],
        "totals": totals,
        "projects": project_rows,
        "globalTopCases": global_top_cases[:50],
        "_allCases": all_cases,
    }


def render_summary_markdown(mapping: dict[str, Any]) -> str:
    totals = mapping["totals"]
    lines = [
        "# gk-core test map — generated summary",
        "",
        f"Generated: {mapping['generatedAt']}  ",
        "Scope: gk-core (read-only join of disk projects, newest TRX, console logs, verification registry).",
        "",
        "## Totals",
        "",
        f"- Test projects: **{totals['projects']}**",
        f"- Static test markers ([Fact]/[Theory]/other): **{totals['staticMarkers']}**",
        f"- Projects with TRX: {totals['trxProjects']}; TRX cases: {totals['trxCases']}; failed in those TRX: {totals['trxFailed']}",
        f"- Projects with 2026-12-30 console summaries: {totals['consoleProjects']}",
        "",
        "## Projects by latest known wall time",
        "",
        "| Wall s | Source | Project | Markers | TRX cases | TRX wall s | TRX failed | Boundaries | Core group |",
        "|---:|---|---|---:|---:|---:|---:|---:|:--:|",
    ]
    for p in mapping["projects"]:
        trx = p.get("trx") or {}
        b = p.get("boundaries") or {}
        lines.append(
            f"| {p['latestWallS'] if p['latestWallS'] is not None else '—'} "
            f"| {p['latestWallSource'] or '—'} "
            f"| `{p['name']}` "
            f"| {p['staticMarkers']} "
            f"| {trx.get('cases', '—')} "
            f"| {trx.get('runWallS', '—')} "
            f"| {(trx.get('outcomes') or {}).get('Failed', 0)} "
            f"| {b.get('count', 0)} "
            f"| {'yes' if p['inCoreGroup'] else ''} |"
        )

    lines += ["", "## Hottest classes per project (TRX summed duration, contention caveat)", ""]
    for p in mapping["projects"]:
        trx = p.get("trx")
        if not trx or not trx.get("topClasses"):
            continue
        if (trx.get("runWallS") or 0) < 3 and (p["latestWallS"] or 0) < 3:
            continue
        lines.append(f"### {p['name']}")
        lines.append("")
        lines.append("| Summed s | Cases | Failed | Class |")
        lines.append("|---:|---:|---:|---|")
        for row in trx["topClasses"][:10]:
            lines.append(f"| {row['durationS']} | {row['cases']} | {row['failed']} | `{row['class']}` |")
        lines.append("")

    lines += ["## Global top 25 cases by TRX wall duration (ranking hint only)", "",
              "| s | Project | Outcome | Case |", "|---:|---|---|---|"]
    for c in mapping["globalTopCases"][:25]:
        lines.append(f"| {c['durationS']} | `{c['project']}` | {c['outcome']} | {c['name'][:150]} |")
    lines.append("")
    lines.append("See `docs/contributing/test-burden-audit.md` before treating these as true cost.")
    lines.append("")
    return "\n".join(lines)


def write_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--workspace-root", type=Path, default=None,
                        help="Keepverse workspace root (default: two levels above this script)")
    parser.add_argument("--core-root", type=Path, default=None,
                        help="gk-core root (default: <workspace-root>/gk-core)")
    parser.add_argument("--console-log", type=Path, action="append", default=[],
                        help="dotnet console summary log to join (repeatable)")
    parser.add_argument("--report-dir", type=Path, default=None,
                        help="Directory for full JSON + markdown summary")
    parser.add_argument("--baseline-json", type=Path, default=None,
                        help="Compact committed baseline JSON path")
    parser.add_argument("--json", action="store_true", help="print machine-readable summary")
    args = parser.parse_args(argv)

    workspace_root = (args.workspace_root or Path(__file__).resolve().parents[2]).resolve()
    core_root = (args.core_root or (workspace_root / "gk-core")).resolve()
    report_dir = (args.report_dir or (workspace_root / "tasks" / "reports" / "test-case-map")).resolve()
    baseline_json = (args.baseline_json or (workspace_root / "docs" / "testing" / "test-case-map" / "gk-core-cost-baseline.v1.json")).resolve()

    try:
        mapping = build_map(workspace_root, core_root, [p.resolve() for p in args.console_log])
    except RuntimeError as exc:
        print(str(exc), file=sys.stderr)
        return EXIT_REFUSED
    except Exception as exc:  # unexpected failure must name the stage
        print(f"REFUSAL: MAP-BUILD-FAILED — {type(exc).__name__}: {exc}", file=sys.stderr)
        return EXIT_FAILED

    all_cases = mapping.pop("_allCases")
    report_dir.mkdir(parents=True, exist_ok=True)
    full_json = report_dir / "gk-core-test-map.full.json"
    write_json(full_json, {**mapping, "cases": all_cases})
    summary_md = report_dir / "gk-core-test-map.summary.md"
    summary_md.parent.mkdir(parents=True, exist_ok=True)
    summary_md.write_text(render_summary_markdown(mapping), encoding="utf-8", newline="\n")

    # Compact baseline: drop per-project topClasses beyond 10 and keep no case dump.
    baseline = {
        **mapping,
        "projects": [
            {**p, "trx": ({**p["trx"], "topClasses": (p["trx"] or {}).get("topClasses", [])[:10]} if p.get("trx") else None)}
            for p in mapping["projects"]
        ],
    }
    write_json(baseline_json, baseline)

    compact = {
        "tool": TOOL_ID,
        "totals": mapping["totals"],
        "fullJson": str(full_json),
        "summaryMarkdown": str(summary_md),
        "baselineJson": str(baseline_json),
        "topProjects": [
            {"name": p["name"], "latestWallS": p["latestWallS"], "source": p["latestWallSource"],
             "markers": p["staticMarkers"], "trxCases": (p.get("trx") or {}).get("cases")}
            for p in mapping["projects"][:12]
        ],
    }
    if args.json:
        print(json.dumps(compact, indent=2, ensure_ascii=False))
    else:
        print(f"[{TOOL_ID}] projects={mapping['totals']['projects']} "
              f"markers={mapping['totals']['staticMarkers']} "
              f"trxCases={mapping['totals']['trxCases']}")
        for row in compact["topProjects"][:10]:
            print(f"  {str(row['latestWallS']):>8}s ({row['source']}) {row['name']}")
        print(f"full: {full_json}")
        print(f"summary: {summary_md}")
        print(f"baseline: {baseline_json}")
    return EXIT_OK


if __name__ == "__main__":
    raise SystemExit(main())
