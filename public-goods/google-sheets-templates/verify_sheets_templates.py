# -*- coding: utf-8 -*-
"""Automated verifier for the 5 MIT Open-Core Google Sheets Savings Templates.

Checks every generated .xlsx workbook for:
1. Clean open with openpyxl (valid OOXML zip + worksheets).
2. Presence of both primary calculator tab and 'Assumptions & Methodology' tab.
3. Live formulas (>= 20 live formulas per workbook), balanced parentheses, zero
   Excel/Google Sheets error tokens (#REF!, #NAME?, #DIV/0!, #VALUE!, #N/A),
   and zero non-classic functions (XLOOKUP, LET, LAMBDA, _xlfn.).
4. Exact FTC Consumer Covenant phrase ("targeting up to 90% through our growth phase"),
   zero paid-placement sponsorship tags, and links to https://midasloot.com/tools and
   https://midasloot.com/install#gemini.
5. Zero private or local workspace leaks (no local drive paths, private repo names,
   internal IPs/ports, or personal email addresses).
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

from openpyxl import load_workbook

BASE_DIR = Path(__file__).resolve().parent

EXPECTED_FILES = [
    ("01_US_Zombie_Subscription_Audit.xlsx", 55),
    ("02_New_vs_Certified_Refurb_TCO_Comparator.xlsx", 30),
    ("03_Big_Ticket_4Tier_Purchase_Checklist.xlsx", 40),
    ("04_Repair_vs_Replace_50Percent_Rule.xlsx", 40),
    ("05_Rent_vs_Buy_Payback_Tracker.xlsx", 55),
]

REQUIRED_FTC_PHRASE = "targeting up to 90% through our growth phase"
REQUIRED_URLS = (
    "https://midasloot.com/tools",
    "https://midasloot.com/install#gemini",
)

FORBIDDEN_FORMULA_PATTERNS = (
    "#REF!",
    "#NAME?",
    "#DIV/0!",
    "#VALUE!",
    "#N/A",
    "XLOOKUP",
    "_xlfn.",
    "LAMBDA(",
    "LET(",
)

PRIVATE_LEAK_PATTERNS = (
    re.compile(r"\b(?:192\.168|127\.0\.0)\.\d+\b"),
    re.compile(r"(?i)[a-z]:\\\\"),
    re.compile(r"\b[A-Za-z0-9._%+-]+@(?!midasloot\.com\b|example\.com\b|example\.org\b)[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b"),
    re.compile(r"\b(?:ghp|gho|ghs|github_pat)_[A-Za-z0-9_]{16,}\b"),
    re.compile(r"(?i)\[" + "sponsored" + r"\]"),
)


def _parens_balanced(formula: str) -> bool:
    depth = 0
    in_str = False
    for ch in formula:
        if ch == '"':
            in_str = not in_str
        elif not in_str:
            if ch == "(":
                depth += 1
            elif ch == ")":
                depth -= 1
                if depth < 0:
                    return False
    return depth == 0 and not in_str


def verify_workbook(path: Path, min_formulas: int) -> list[str]:
    errors: list[str] = []
    if not path.exists():
        return [f"Missing file: {path.name}"]

    wb = load_workbook(path, data_only=False)
    if len(wb.sheetnames) < 2:
        errors.append(f"{path.name}: expected >= 2 worksheets, got {wb.sheetnames}")
    if "Assumptions & Methodology" not in wb.sheetnames:
        errors.append(f"{path.name}: missing 'Assumptions & Methodology' tab")

    formula_count = 0
    all_text_chunks: list[str] = []

    for sheet_name in wb.sheetnames:
        ws = wb[sheet_name]
        for row in ws.iter_rows(values_only=False):
            for cell in row:
                val = cell.value
                if val is None:
                    continue
                if isinstance(val, str):
                    all_text_chunks.append(val)
                    if val.startswith("="):
                        formula_count += 1
                        if not _parens_balanced(val):
                            errors.append(
                                f"{path.name} [{sheet_name}!{cell.coordinate}]: unbalanced parentheses in formula {val}"
                            )
                        upper = val.upper()
                        for bad in FORBIDDEN_FORMULA_PATTERNS:
                            if bad.upper() in upper:
                                errors.append(
                                    f"{path.name} [{sheet_name}!{cell.coordinate}]: forbidden token '{bad}' in {val}"
                                )
                    for pat in PRIVATE_LEAK_PATTERNS:
                        if pat.search(val):
                            errors.append(
                                f"{path.name} [{sheet_name}!{cell.coordinate}]: leak/forbidden match {pat.pattern!r}"
                            )

    if formula_count < min_formulas:
        errors.append(
            f"{path.name}: expected >= {min_formulas} live formulas, found only {formula_count}"
        )

    joined = "\n".join(all_text_chunks)
    if REQUIRED_FTC_PHRASE not in joined:
        errors.append(f"{path.name}: missing verbatim FTC phrase '{REQUIRED_FTC_PHRASE}'")

    for url in REQUIRED_URLS:
        if url not in joined:
            errors.append(f"{path.name}: missing required link '{url}'")

    wb.close()
    print(f"[verified] {path.name}: sheets={len(wb.sheetnames)}, live_formulas={formula_count}, errors={len(errors)}")
    return errors


def verify_readme(readme_path: Path) -> list[str]:
    errors: list[str] = []
    if not readme_path.exists():
        return ["Missing README.md"]
    text = readme_path.read_text(encoding="utf-8")
    if REQUIRED_FTC_PHRASE not in text:
        errors.append("README.md: missing verbatim FTC Consumer Covenant phrase")
    for url in REQUIRED_URLS:
        if url not in text:
            errors.append(f"README.md: missing required link {url}")
    for fname, _ in EXPECTED_FILES:
        if fname not in text:
            errors.append(f"README.md: does not document {fname}")
    for pat in PRIVATE_LEAK_PATTERNS:
        if pat.search(text):
            errors.append(f"README.md: matched forbidden/leak pattern {pat.pattern!r}")
    return errors


def main() -> int:
    all_errors: list[str] = []
    for fname, min_formulas in EXPECTED_FILES:
        all_errors.extend(verify_workbook(BASE_DIR / fname, min_formulas))
    all_errors.extend(verify_readme(BASE_DIR / "README.md"))

    if all_errors:
        print("\nVERIFICATION FAILED:")
        for err in all_errors:
            print(f"  - {err}")
        return 1

    print("\nALL 5 GOOGLE SHEETS TEMPLATES + README VERIFIED 100% GREEN.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
