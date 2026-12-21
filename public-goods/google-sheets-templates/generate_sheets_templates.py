# -*- coding: utf-8 -*-
"""Generate 5 high-craft, Google-Sheets-import-ready US consumer savings workbooks.

All workbooks use:
- 100% live, classic Excel + Google Sheets compatible formulas (SUM, SUMIF, COUNTIF,
  IF, AND, OR, ROUND, MAX, MIN, IFERROR — zero _xlfn. or XLOOKUP compatibility traps).
- Minimalist Obsidian (#05070B) x Ceramic White (#F5F5F7) visual hierarchy with
  clearly shaded editable input cells (soft ice tint #EFF6FF, navy input font #1D4ED8).
- Transparent Assumptions & Methodology tab on every workbook.
- Zero merchant ads, zero sponsored rankings, and verbatim FTC-safe Consumer Covenant
  ("targeting up to 90% through our growth phase").

Run:
    python public-goods/google-sheets-templates/generate_sheets_templates.py
"""
from __future__ import annotations

from pathlib import Path
from typing import Any

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

OUT_DIR = Path(__file__).resolve().parent

# Minimalist Obsidian x Ceramic White palette (Apple-grade clean finance styling)
C_OBSIDIAN = "05070B"
C_SLATE = "1C2029"
C_CERAMIC = "F5F5F7"
C_WHITE = "FFFFFF"
C_BORDER = "D1D5DB"
C_BORDER_DARK = "374151"
C_TEXT_DARK = "111827"
C_TEXT_MUTED = "4B5563"
C_INPUT_BG = "EFF6FF"
C_INPUT_TXT = "1D4ED8"
C_KPI_BG = "F8FAFC"
C_GREEN_BG = "ECFDF5"
C_GREEN_TXT = "065F46"
C_AMBER_BG = "FFFBEB"
C_AMBER_TXT = "92400E"
C_RED_BG = "FEF2F2"
C_RED_TXT = "991B1B"
C_SUBHEADER_BG = "E5E7EB"

FONT_FAMILY = "Calibri"

FTC_COVENANT_HEADLINE = (
    "MidasLoot is your independent AI money-saving butler—built strictly on the consumer's side:"
)
FTC_COVENANT_COMMITMENTS = [
    ("Free for users, forever.", "No paywalls, no user subscriptions."),
    (
        "Lowest-cost need fulfillment first.",
        "Our #1 job is helping your AI solve your real need at the lowest possible cost—even if the best answer is fixing what you own or not buying at all.",
    ),
    (
        "Zero merchant ads. Never paid to rank or steer.",
        "We never take advertising fees from brands or retailers and never sell sponsored placements or biased recommendations.",
    ),
    (
        "Reinvesting for collective buyer power.",
        "When you do choose to buy, we earn transparent standard referral fees—and we commit to reinvesting the vast majority of our revenue (targeting up to 90% through our growth phase) back into keeping MidasLoot free, expanding independent price intelligence, and growing our user base so our collective scale forces merchants to offer our users better real deals.",
    ),
]
FTC_FOOTER_SHORT = (
    "Independent Consumer Public Good (MIT License) | Free forever · Zero merchant ads · "
    "Reinvesting the vast majority of referral revenue (targeting up to 90% through our growth phase) "
    "for collective buyer power | Calculators: https://midasloot.com/tools | "
    "Gemini / AI Butler Setup: https://midasloot.com/install#gemini"
)

FMT_USD = "$#,##0.00"
FMT_USD0 = "$#,##0"
FMT_PCT = "0.0%"
FMT_INT = "#,##0"
FMT_DEC1 = "0.0"
FMT_DEC2 = "0.00"

THIN_SIDE = Side(style="thin", color=C_BORDER)
MED_DARK_SIDE = Side(style="medium", color=C_OBSIDIAN)
DOUBLE_BOTTOM = Side(style="double", color=C_OBSIDIAN)

BORDER_CELL = Border(left=THIN_SIDE, right=THIN_SIDE, top=THIN_SIDE, bottom=THIN_SIDE)
BORDER_KPI = Border(left=THIN_SIDE, right=THIN_SIDE, top=MED_DARK_SIDE, bottom=THIN_SIDE)
BORDER_TOTAL = Border(top=THIN_SIDE, bottom=DOUBLE_BOTTOM, left=THIN_SIDE, right=THIN_SIDE)


def _fill(hex_color: str) -> PatternFill:
    return PatternFill(start_color=hex_color, end_color=hex_color, fill_type="solid")


def _font(size: int = 10, bold: bool = False, color: str = C_TEXT_DARK, italic: bool = False) -> Font:
    return Font(name=FONT_FAMILY, size=size, bold=bold, color=color, italic=italic)


def _setup_sheet_chrome(ws: Any, title: str, subtitle: str, max_col: int) -> None:
    ws.views.sheetView[0].showGridLines = True
    end_col = get_column_letter(max_col)

    ws.merge_cells(f"A1:{end_col}1")
    c1 = ws["A1"]
    c1.value = title
    c1.font = _font(size=15, bold=True, color=C_WHITE)
    c1.fill = _fill(C_OBSIDIAN)
    c1.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws.row_dimensions[1].height = 34

    ws.merge_cells(f"A2:{end_col}2")
    c2 = ws["A2"]
    c2.value = subtitle
    c2.font = _font(size=10, italic=True, color=C_CERAMIC)
    c2.fill = _fill(C_SLATE)
    c2.alignment = Alignment(horizontal="left", vertical="center", indent=1, wrap_text=True)
    ws.row_dimensions[2].height = 24

    ws.merge_cells(f"A3:{end_col}3")
    c3 = ws["A3"]
    c3.value = "HOW TO USE: Edit ONLY the blue-shaded input cells. All totals, verdicts, and payback metrics update automatically via live formulas."
    c3.font = _font(size=9, bold=True, color=C_INPUT_TXT)
    c3.fill = _fill(C_INPUT_BG)
    c3.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws.row_dimensions[3].height = 22


def _style_table_header(ws: Any, row_idx: int, headers: list[str]) -> None:
    ws.row_dimensions[row_idx].height = 28
    for col_idx, label in enumerate(headers, start=1):
        cell = ws.cell(row=row_idx, column=col_idx, value=label)
        cell.font = _font(size=10, bold=True, color=C_WHITE)
        cell.fill = _fill(C_OBSIDIAN)
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = BORDER_CELL


def _style_input(cell: Any, num_fmt: str | None = None, align: str = "right") -> None:
    cell.font = _font(size=10, bold=False, color=C_INPUT_TXT)
    cell.fill = _fill(C_INPUT_BG)
    cell.border = BORDER_CELL
    cell.alignment = Alignment(horizontal=align, vertical="center", wrap_text=True)
    if num_fmt:
        cell.number_format = num_fmt


def _style_formula(
    cell: Any,
    num_fmt: str | None = None,
    bold: bool = False,
    bg: str = C_WHITE,
    color: str = C_TEXT_DARK,
    align: str = "right",
) -> None:
    cell.font = _font(size=10, bold=bold, color=color)
    cell.fill = _fill(bg)
    cell.border = BORDER_CELL
    cell.alignment = Alignment(horizontal=align, vertical="center", wrap_text=True)
    if num_fmt:
        cell.number_format = num_fmt


def _add_footer(ws: Any, row_idx: int, max_col: int, tool_slug_url: str) -> None:
    end_col = get_column_letter(max_col)
    ws.merge_cells(f"A{row_idx}:{end_col}{row_idx}")
    c = ws.cell(row=row_idx, column=1, value=FTC_FOOTER_SHORT)
    c.font = _font(size=9, italic=True, color=C_TEXT_MUTED)
    c.fill = _fill(C_CERAMIC)
    c.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True, indent=1)
    ws.row_dimensions[row_idx].height = 30

    ws.merge_cells(f"A{row_idx + 1}:{end_col}{row_idx + 1}")
    c2 = ws.cell(
        row=row_idx + 1,
        column=1,
        value=f"Interactive Web Companion Calculator: {tool_slug_url}  |  All 232 Free Calculators: https://midasloot.com/tools  |  Gemini Setup: https://midasloot.com/install#gemini",
    )
    c2.font = _font(size=9, bold=True, color=C_OBSIDIAN)
    c2.fill = _fill(C_SUBHEADER_BG)
    c2.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws.row_dimensions[row_idx + 1].height = 22


def _add_methodology_sheet(
    wb: Workbook,
    template_name: str,
    purpose: str,
    formula_notes: list[tuple[str, str]],
    companion_url: str,
) -> None:
    ws = wb.create_sheet(title="Assumptions & Methodology")
    _setup_sheet_chrome(
        ws,
        f"{template_name} — Transparent Assumptions & Methodology",
        purpose,
        max_col=3,
    )

    ws.column_dimensions["A"].width = 32
    ws.column_dimensions["B"].width = 76
    ws.column_dimensions["C"].width = 24

    _style_table_header(ws, 5, ["Component / Formula", "Transparent Logic & Consumer Assumption", "Reference"])
    row = 6
    for comp, desc in formula_notes:
        c1 = ws.cell(row=row, column=1, value=comp)
        c2 = ws.cell(row=row, column=2, value=desc)
        c3 = ws.cell(row=row, column=3, value="Live Formula")
        _style_formula(c1, bold=True, bg=C_KPI_BG, align="left")
        _style_formula(c2, bg=C_WHITE, align="left")
        _style_formula(c3, bg=C_GREEN_BG, color=C_GREEN_TXT, align="center", bold=True)
        ws.row_dimensions[row].height = 32
        row += 1

    row += 1
    ws.merge_cells(f"A{row}:C{row}")
    hdr = ws.cell(row=row, column=1, value="MidasLoot Consumer Covenant (FTC-Safe Verbatim Standard)")
    hdr.font = _font(size=11, bold=True, color=C_WHITE)
    hdr.fill = _fill(C_OBSIDIAN)
    hdr.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws.row_dimensions[row].height = 26
    row += 1

    ws.merge_cells(f"A{row}:C{row}")
    h2 = ws.cell(row=row, column=1, value=FTC_COVENANT_HEADLINE)
    h2.font = _font(size=10, bold=True, color=C_TEXT_DARK)
    h2.fill = _fill(C_CERAMIC)
    h2.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws.row_dimensions[row].height = 24
    row += 1

    for label, detail in FTC_COVENANT_COMMITMENTS:
        c1 = ws.cell(row=row, column=1, value=label)
        ws.merge_cells(f"B{row}:C{row}")
        c2 = ws.cell(row=row, column=2, value=detail)
        _style_formula(c1, bold=True, bg=C_KPI_BG, align="left")
        _style_formula(c2, bg=C_WHITE, align="left")
        ws.row_dimensions[row].height = 42 if "90%" in detail else 28
        row += 1

    row += 1
    ws.merge_cells(f"A{row}:C{row}")
    guide = ws.cell(
        row=row,
        column=1,
        value=(
            "Google Sheets Import: Upload to Google Drive -> Open with Google Sheets -> File -> Make a copy. "
            f"MIT License (free to fork, customize, and share). Web Tool: {companion_url} | "
            "Hub: https://midasloot.com/tools | Gemini Guide: https://midasloot.com/install#gemini"
        ),
    )
    guide.font = _font(size=9, color=C_TEXT_MUTED)
    guide.fill = _fill(C_CERAMIC)
    guide.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True, indent=1)
    ws.row_dimensions[row].height = 36


def _set_col_widths(ws: Any, widths: dict[str, float]) -> None:
    for col_letter, width in widths.items():
        ws.column_dimensions[col_letter].width = width


# ---------------------------------------------------------------------------
# Template 1: 01_US_Zombie_Subscription_Audit.xlsx
# ---------------------------------------------------------------------------
def build_01_zombie_subscription_audit(out_path: Path) -> None:
    wb = Workbook()
    ws = wb.active
    ws.title = "Zombie Sub Audit"
    _setup_sheet_chrome(
        ws,
        "US Household Zombie Subscription Purge & 5-Year Opportunity Cost Audit",
        "Audit recurring monthly/annual subscriptions, quantify real cost-per-use, flag silent creep, and model 5-year compounded savings.",
        max_col=11,
    )

    # Assumptions bar (Row 5)
    ws.row_dimensions[5].height = 24
    ws["A5"] = "Assumed Annual Return (HYSA / Index):"
    _style_formula(ws["A5"], bold=True, bg=C_CERAMIC, align="left")
    ws.merge_cells("A5:B5")
    ws["C5"] = 0.05
    _style_input(ws["C5"], FMT_PCT, align="center")

    ws["D5"] = "Projection Horizon (Years):"
    _style_formula(ws["D5"], bold=True, bg=C_CERAMIC, align="left")
    ws.merge_cells("D5:E5")
    ws["F5"] = 5
    _style_input(ws["F5"], FMT_INT, align="center")

    ws["G5"] = "Zombie Usage Cutoff (Uses/Mo):"
    _style_formula(ws["G5"], bold=True, bg=C_CERAMIC, align="left")
    ws.merge_cells("G5:H5")
    ws["I5"] = 2
    _style_input(ws["I5"], FMT_INT, align="center")

    ws["J5"] = "Active Rows:"
    _style_formula(ws["J5"], bold=True, bg=C_CERAMIC, align="right")
    ws["K5"] = '=COUNTIF(A11:A22,"<>")'
    _style_formula(ws["K5"], FMT_INT, bold=True, bg=C_KPI_BG, align="center")

    # KPI Summary Cards (Rows 7-8)
    kpis = [
        ("A", "B", "Current Annual Burn", "=SUM(F11:F22)", FMT_USD0, C_KPI_BG, C_TEXT_DARK),
        ("C", "D", "Kill / Downgrade Savings / Yr", '=SUMIF(J11:J22,"Cancel",F11:F22)+SUMIF(J11:J22,"Downgrade",F11:F22)*0.5', FMT_USD0, C_GREEN_BG, C_GREEN_TXT),
        ("E", "F", "5-Yr Opportunity Cost (Compounded)", '=IFERROR(ROUND((SUMIF(J11:J22,"Cancel",F11:F22)+SUMIF(J11:J22,"Downgrade",F11:F22)*0.5)*(((1+C5)^F5-1)/C5),2),0)', FMT_USD0, C_GREEN_BG, C_GREEN_TXT),
        ("G", "H", "Auto-Flagged Zombie Count", '=COUNTIF(I11:I22,"ZOMBIE*")', FMT_INT, C_RED_BG, C_RED_TXT),
        ("I", "K", "Post-Purge Monthly Spend", '=ROUND((SUM(F11:F22)-(SUMIF(J11:J22,"Cancel",F11:F22)+SUMIF(J11:J22,"Downgrade",F11:F22)*0.5))/12,2)', FMT_USD, C_KPI_BG, C_OBSIDIAN),
    ]
    ws.row_dimensions[7].height = 20
    ws.row_dimensions[8].height = 28
    for c_start, c_end, label, formula, fmt, bg, fg in kpis:
        ws.merge_cells(f"{c_start}7:{c_end}7")
        ws.merge_cells(f"{c_start}8:{c_end}8")
        lbl_cell = ws[f"{c_start}7"]
        lbl_cell.value = label
        lbl_cell.font = _font(size=9, bold=True, color=C_TEXT_MUTED)
        lbl_cell.fill = _fill(bg)
        lbl_cell.alignment = Alignment(horizontal="center", vertical="center")
        lbl_cell.border = BORDER_KPI

        val_cell = ws[f"{c_start}8"]
        val_cell.value = formula
        val_cell.font = _font(size=14, bold=True, color=fg)
        val_cell.fill = _fill(bg)
        val_cell.alignment = Alignment(horizontal="center", vertical="center")
        val_cell.number_format = fmt
        val_cell.border = BORDER_CELL

    headers = [
        "Service / Subscription",
        "Category",
        "Billing Cycle\n(Monthly/Annual)",
        "Billed Amount\n($)",
        "Monthly Equiv.\n($)",
        "Annual Cost\n($)",
        "Real Uses\nper Month",
        "Cost per Use\n($)",
        "Auto Audit Signal",
        "Action\n(Keep/Downgrade/Cancel)",
        "5-Yr Savings if Purged\n($)",
    ]
    _style_table_header(ws, 10, headers)

    sample_rows = [
        ("ISP Modem & Router Rental", "Utilities / Telecom", "Monthly", 15.00, 30, "Cancel"),
        ("Streaming Service #1 (4K Ad-Free)", "Streaming", "Monthly", 22.99, 14, "Keep"),
        ("Streaming Service #2 (Rarely Watched)", "Streaming", "Monthly", 15.99, 1, "Cancel"),
        ("Streaming Service #3 (Bundle Overlap)", "Streaming", "Monthly", 11.99, 1, "Cancel"),
        ("Cloud Storage 2TB Plan", "Cloud / SaaS", "Monthly", 9.99, 8, "Downgrade"),
        ("Smart Security Camera Cloud Plan", "Smart Home", "Annual", 120.00, 2, "Cancel"),
        ("Gym Membership (Low Attendance)", "Fitness", "Monthly", 49.00, 2, "Cancel"),
        ("Creative Suite Subscription", "Software", "Monthly", 59.99, 3, "Downgrade"),
        ("Grocery / Retail Delivery Pass", "Shopping", "Annual", 139.00, 4, "Keep"),
        ("Audiobook Monthly Credit Plan", "Media", "Monthly", 14.95, 1, "Cancel"),
        ("Printer Ink Auto-Subscription", "Office", "Monthly", 11.99, 2, "Cancel"),
        ("News / App Trial Forgot to Cancel", "Media", "Monthly", 12.99, 0, "Cancel"),
    ]

    for idx, (name, cat, cycle, amt, uses, action) in enumerate(sample_rows, start=11):
        ws.row_dimensions[idx].height = 24
        c_a = ws.cell(row=idx, column=1, value=name)
        c_b = ws.cell(row=idx, column=2, value=cat)
        c_c = ws.cell(row=idx, column=3, value=cycle)
        c_d = ws.cell(row=idx, column=4, value=amt)
        _style_input(c_a, align="left")
        _style_input(c_b, align="left")
        _style_input(c_c, align="center")
        _style_input(c_d, FMT_USD, align="right")

        c_e = ws.cell(row=idx, column=5, value=f'=IF(C{idx}="Annual",ROUND(D{idx}/12,2),ROUND(D{idx},2))')
        c_f = ws.cell(row=idx, column=6, value=f'=ROUND(E{idx}*12,2)')
        _style_formula(c_e, FMT_USD)
        _style_formula(c_f, FMT_USD, bold=True)

        c_g = ws.cell(row=idx, column=7, value=uses)
        _style_input(c_g, FMT_INT, align="center")

        c_h = ws.cell(row=idx, column=8, value=f'=IF(G{idx}>0,ROUND(E{idx}/G{idx},2),E{idx})')
        _style_formula(c_h, FMT_USD)

        c_i = ws.cell(
            row=idx,
            column=9,
            value=f'=IF(G{idx}=0,"ZOMBIE - Zero Usage",IF(G{idx}<=$I$5,"ZOMBIE - Low Usage",IF(E{idx}/MAX(G{idx},1)>8,"REVIEW - High $/Use","Healthy")))',
        )
        _style_formula(c_i, align="center", bg=C_KPI_BG)

        c_j = ws.cell(row=idx, column=10, value=action)
        _style_input(c_j, align="center")

        c_k = ws.cell(
            row=idx,
            column=11,
            value=f'=IF(J{idx}="Cancel",ROUND(F{idx}*(((1+$C$5)^$F$5-1)/$C$5),2),IF(J{idx}="Downgrade",ROUND(F{idx}*0.5*(((1+$C$5)^$F$5-1)/$C$5),2),0))',
        )
        _style_formula(c_k, FMT_USD0, bold=True, bg=C_GREEN_BG, color=C_GREEN_TXT)

    # Totals row (Row 23)
    ws.row_dimensions[23].height = 26
    ws["A23"] = "TOTAL HOUSEHOLD SUBSCRIPTIONS"
    ws.merge_cells("A23:D23")
    _style_formula(ws["A23"], bold=True, bg=C_SUBHEADER_BG, align="left")
    ws["E23"] = "=SUM(E11:E22)"
    ws["F23"] = "=SUM(F11:F22)"
    ws["G23"] = "=SUM(G11:G22)"
    ws["H23"] = "=IFERROR(ROUND(E23/MAX(G23,1),2),0)"
    ws["I23"] = '=COUNTIF(I11:I22,"ZOMBIE*")&" Flagged"'
    ws["J23"] = '=COUNTIF(J11:J22,"Cancel")&" Cancel / "&COUNTIF(J11:J22,"Downgrade")&" Cut"'
    ws["K23"] = "=SUM(K11:K22)"
    for col, fmt, align in [
        ("E", FMT_USD, "right"),
        ("F", FMT_USD, "right"),
        ("G", FMT_INT, "center"),
        ("H", FMT_USD, "right"),
        ("I", None, "center"),
        ("J", None, "center"),
        ("K", FMT_USD0, "right"),
    ]:
        cell = ws[f"{col}23"]
        _style_formula(cell, fmt, bold=True, bg=C_SUBHEADER_BG, align=align)
        cell.border = BORDER_TOTAL

    _add_footer(ws, 25, 11, "https://midasloot.com/tools/isp-modem-router-rental-vs-buy-calculator")
    ws.freeze_panes = "A11"
    _set_col_widths(
        ws,
        {"A": 34, "B": 18, "C": 16, "D": 14, "E": 14, "F": 14, "G": 12, "H": 13, "I": 22, "J": 20, "K": 20},
    )

    _add_methodology_sheet(
        wb,
        "US Zombie Subscription Audit",
        "Quantifies recurring monthly & annual leakage and compounds avoided payments over a user-defined investment horizon.",
        [
            ("Monthly Equivalent", "Divides Annual charges by 12 so monthly and annual contracts compare on an apples-to-apples basis."),
            ("Auto Audit Signal", "Flags subscriptions with 0 uses/month or <= the editable Zombie Usage Cutoff, or exceeding $8.00 per real use."),
            ("5-Year Opportunity Cost", "Applies standard future-value of an annual annuity: Annual_Savings * (((1 + r)^N - 1) / r), defaulting to 5% HYSA/index return over 5 years."),
            ("Downgrade Assumption", "Assumes a 'Downgrade' action recovers 50% of the subscription's annual spend (e.g., switching 4K family tier to ad-supported or basic tier)."),
        ],
        "https://midasloot.com/tools/isp-modem-router-rental-vs-buy-calculator",
    )
    wb.save(out_path)


# ---------------------------------------------------------------------------
# Template 2: 02_New_vs_Certified_Refurb_TCO_Comparator.xlsx
# ---------------------------------------------------------------------------
def build_02_new_vs_refurb_tco(out_path: Path) -> None:
    wb = Workbook()
    ws = wb.active
    ws.title = "New vs Refurb TCO"
    _setup_sheet_chrome(
        ws,
        "Brand-New vs. Certified Refurbished vs. Open-Box — 3-Year True TCO Comparator",
        "Compare upfront price, warranty-gap risk penalty, mandatory accessories, consumables, energy, and resale value across condition tiers.",
        max_col=7,
    )

    # Global assumptions (Row 5)
    ws.row_dimensions[5].height = 24
    ws["A5"] = "Product Model Being Evaluated:"
    _style_formula(ws["A5"], bold=True, bg=C_CERAMIC, align="left")
    ws["B5"] = "Breville Barista Express (BES870XL) / Example"
    ws.merge_cells("B5:C5")
    _style_input(ws["B5"], align="left")

    ws["D5"] = "Ownership Horizon (Yrs):"
    _style_formula(ws["D5"], bold=True, bg=C_CERAMIC, align="right")
    ws["E5"] = 3
    _style_input(ws["E5"], FMT_DEC1, align="center")

    ws["F5"] = "Uses per Year:"
    _style_formula(ws["F5"], bold=True, bg=C_CERAMIC, align="right")
    ws["G5"] = 300
    _style_input(ws["G5"], FMT_INT, align="center")

    # KPI Summary (Rows 7-8)
    ws.row_dimensions[7].height = 20
    ws.row_dimensions[8].height = 28
    kpis = [
        ("A", "B", "Lowest Risk-Adjusted 3-Yr TCO", "=MIN(C23:F23)", FMT_USD0, C_GREEN_BG, C_GREEN_TXT),
        ("C", "D", "Best-Value Condition Tier", '=IF(D23=MIN(C23:F23),"Certified Refurbished",IF(E23=MIN(C23:F23),"Retailer Open-Box",IF(F23=MIN(C23:F23),"Seller Refurbished","Brand New")))', None, C_GREEN_BG, C_GREEN_TXT),
        ("E", "E", "Max Savings vs New", "=MAX(0,C23-MIN(D23:F23))", FMT_USD0, C_KPI_BG, C_OBSIDIAN),
        ("F", "G", "Best Cost per Use", "=IFERROR(ROUND(MIN(C23:F23)/(E5*G5),2),0)", FMT_USD, C_KPI_BG, C_OBSIDIAN),
    ]
    for cs, ce, lbl, formula, fmt, bg, fg in kpis:
        if cs != ce:
            ws.merge_cells(f"{cs}7:{ce}7")
            ws.merge_cells(f"{cs}8:{ce}8")
        c_l = ws[f"{cs}7"]
        c_l.value = lbl
        c_l.font = _font(size=9, bold=True, color=C_TEXT_MUTED)
        c_l.fill = _fill(bg)
        c_l.alignment = Alignment(horizontal="center", vertical="center")
        c_l.border = BORDER_KPI

        c_v = ws[f"{cs}8"]
        c_v.value = formula
        c_v.font = _font(size=13, bold=True, color=fg)
        c_v.fill = _fill(bg)
        c_v.alignment = Alignment(horizontal="center", vertical="center")
        if fmt:
            c_v.number_format = fmt
        c_v.border = BORDER_CELL

    headers = [
        "Cost & Risk Line Item",
        "Unit / Rule",
        "Tier 1:\nBrand New",
        "Tier 2:\nManufacturer\nCertified Refurb",
        "Tier 3:\nAuthorized\nOpen-Box",
        "Tier 4:\n3rd-Party\nSeller Refurb",
        "Consumer Guardrail Notes",
    ]
    _style_table_header(ws, 10, headers)

    # Input rows 11-18
    input_rows = [
        (11, "Listing Purchase Price", "$ Upfront", [699.95, 519.00, 569.99, 469.00], FMT_USD, "Never compare non-New price against Brand-New MSRP as '% off'"),
        (12, "Sales Tax & Shipping", "$ Upfront", [56.00, 41.52, 45.60, 37.52], FMT_USD, "Check return shipping & restocking fee policy"),
        (13, "Missing / Mandatory Accessories", "$ Upfront", [0.00, 0.00, 25.00, 45.00], FMT_USD, "Open-box/seller refurb often omits filters, cables, or manuals"),
        (14, "Included Warranty Length", "Days", [365, 365, 365, 90], FMT_INT, "Manufacturer Certified / eBay 2000 often carry 1-2 yr coverage"),
        (15, "Manufacturer-Backed Warranty? (1=Yes, 0=No)", "Flag (1/0)", [1, 1, 1, 0], FMT_INT, "Non-OEM seller refurbs incur a 7% issuer risk haircut"),
        (16, "Annual Consumables (Filters, Pods, Bags)", "$ / Year", [110.00, 110.00, 110.00, 110.00], FMT_USD, "Identical across tiers—often exceeds hardware discount over 3 yrs"),
        (17, "Annual Energy & Routine Maintenance", "$ / Year", [35.00, 35.00, 35.00, 45.00], FMT_USD, "Include descaling/gaskets/battery wear"),
        (18, "Expected Resale / Salvage Value at Horizon", "$ End", [240.00, 210.00, 220.00, 160.00], FMT_USD, "Conservative private-sale value after horizon"),
    ]
    for r, label, unit, vals, fmt, note in input_rows:
        ws.row_dimensions[r].height = 24
        _style_formula(ws.cell(row=r, column=1, value=label), bold=False, bg=C_WHITE, align="left")
        _style_formula(ws.cell(row=r, column=2, value=unit), bg=C_CERAMIC, align="center")
        for idx, val in enumerate(vals, start=3):
            c = ws.cell(row=r, column=idx, value=val)
            _style_input(c, fmt, align="right")
        _style_formula(ws.cell(row=r, column=7, value=note), bg=C_KPI_BG, color=C_TEXT_MUTED, align="left")

    # Calculated rows 19-26
    calc_specs = [
        (19, "Raw Discount vs. Brand-New Street Price", "%", lambda col: f'=IFERROR((C11-{col}11)/C11,0)', FMT_PCT, False, C_WHITE),
        (20, "Total Upfront + Mandatory Accessories", "$", lambda col: f"=ROUND({col}11+{col}12+{col}13,2)", FMT_USD, False, C_WHITE),
        (21, "Total Recurring Costs (Horizon)", "$", lambda col: f"=ROUND(({col}16+{col}17)*$E$5,2)", FMT_USD, False, C_WHITE),
        (22, "Warranty & Non-OEM Issuer Risk Penalty", "$", lambda col: f"=ROUND($C$11*((1-MIN(1,{col}14/MAX($C$14,1)))*0.08+IF({col}15=1,0,0.07)),2)", FMT_USD, False, C_AMBER_BG),
        (23, "RISK-ADJUSTED NET TCO (HORIZON)", "$ Total", lambda col: f"=MAX(0,ROUND({col}20+{col}21+{col}22-{col}18,2))", FMT_USD, True, C_GREEN_BG),
        (24, "Annualized Risk-Adjusted Cost", "$ / Year", lambda col: f"=IFERROR(ROUND({col}23/$E$5,2),0)", FMT_USD, True, C_KPI_BG),
        (25, "Effective Cost per Use", "$ / Use", lambda col: f"=IFERROR(ROUND({col}23/($E$5*$G$5),2),0)", FMT_USD, False, C_WHITE),
        (26, "Condition & Value Verdict", "Rule", lambda col: (
            f'=IF({col}11=$C$11,"Baseline (New)",IF({col}23<=$C$23*0.85,"STRONG BUY",IF({col}23<$C$23*0.95,"REASONABLE","BUY NEW INSTEAD")))'
        ), None, True, C_SUBHEADER_BG),
    ]
    for r, label, unit, fn, fmt, bold, bg in calc_specs:
        ws.row_dimensions[r].height = 26
        _style_formula(ws.cell(row=r, column=1, value=label), bold=bold, bg=bg, align="left")
        _style_formula(ws.cell(row=r, column=2, value=unit), bold=bold, bg=C_CERAMIC, align="center")
        for c_idx in range(3, 7):
            col_l = get_column_letter(c_idx)
            cell = ws.cell(row=r, column=c_idx, value=fn(col_l))
            _style_formula(cell, fmt, bold=bold, bg=bg, align="center" if fmt is None else "right")
            if r == 23:
                cell.border = BORDER_TOTAL
        note_val = (
            "Matches Open Consumer Truth tco-formulas (8% max warranty gap + 7% non-OEM penalty)"
            if r == 22
            else ("Winner has the lowest net risk-adjusted 3-year total cost" if r == 23 else "")
        )
        _style_formula(ws.cell(row=r, column=7, value=note_val), bg=C_KPI_BG, color=C_TEXT_MUTED, align="left")

    _add_footer(ws, 28, 7, "https://midasloot.com/tools/breville-espresso-refurb-fake-discount-checker")
    ws.freeze_panes = "A11"
    _set_col_widths(ws, {"A": 38, "B": 13, "C": 16, "D": 18, "E": 16, "F": 16, "G": 42})

    _add_methodology_sheet(
        wb,
        "New vs Certified Refurbished TCO Comparator",
        "Applies MidasLoot's open-source 5-Tier Condition Taxonomy and Risk-Adjusted Refurbished Value math.",
        [
            ("Warranty Gap Risk Haircut", "Formula: Brand_New_Price * (1 - MIN(1, Refurb_Days / New_Days)) * 8%. Reflects out-of-pocket failure exposure when warranty is shorter."),
            ("Non-OEM Issuer Penalty", "Adds a transparent 7% haircut when Warranty Issuer is NOT manufacturer-backed (e.g., third-party seller refurbished vs Apple/Breville/Dyson Certified)."),
            ("Anti-Fake-MSRP Discipline", "Non-new tiers are NEVER compared against inflated MSRP as a headline '% off' sale; savings are anchored strictly to observed Brand-New street price."),
            ("Consumables Reality Check", "Includes 3 years of filters, pods, or bags so a $50 cheaper machine with expensive proprietary refills cannot hide its true TCO."),
        ],
        "https://midasloot.com/tools/breville-espresso-refurb-fake-discount-checker",
    )
    wb.save(out_path)


# ---------------------------------------------------------------------------
# Template 3: 03_Big_Ticket_4Tier_Purchase_Checklist.xlsx
# ---------------------------------------------------------------------------
def build_03_big_ticket_4tier_checklist(out_path: Path) -> None:
    wb = Workbook()
    ws = wb.active
    ws.title = "4-Tier Purchase Guard"
    _setup_sheet_chrome(
        ws,
        "US $150–$1,500 Big-Ticket 4-Tier Minimum-Cost Decision & 72-Hour Cooling-Off Sheet",
        "Apply the 4-Tier Minimum-Cost Ladder (Keep/DIY -> Repair -> Certified Refurb -> Verified New) plus a 72-hour impulse cooling-off gate.",
        max_col=12,
    )

    # Household guardrail parameters (Row 5)
    ws.row_dimensions[5].height = 24
    ws["A5"] = "Monthly Discretionary Budget ($):"
    ws.merge_cells("A5:B5")
    _style_formula(ws["A5"], bold=True, bg=C_CERAMIC, align="left")
    ws["C5"] = 800.00
    _style_input(ws["C5"], FMT_USD, align="right")

    ws["D5"] = "Cooling-Off Gate (Hours):"
    ws.merge_cells("D5:E5")
    _style_formula(ws["D5"], bold=True, bg=C_CERAMIC, align="left")
    ws["F5"] = 72
    _style_input(ws["F5"], FMT_INT, align="center")

    ws["G5"] = "Max Target Cost / Use ($):"
    ws.merge_cells("G5:H5")
    _style_formula(ws["G5"], bold=True, bg=C_CERAMIC, align="left")
    ws["I5"] = 3.00
    _style_input(ws["I5"], FMT_USD, align="right")

    ws["J5"] = "Items Logged:"
    _style_formula(ws["J5"], bold=True, bg=C_CERAMIC, align="right")
    ws["K5"] = '=COUNTIF(A11:A18,"<>")'
    ws.merge_cells("K5:L5")
    _style_formula(ws["K5"], FMT_INT, bold=True, bg=C_KPI_BG, align="center")

    # KPI Cards (Rows 7-8)
    ws.row_dimensions[7].height = 20
    ws.row_dimensions[8].height = 28
    kpis = [
        ("A", "C", "Total Retail Wishlist Cost", "=SUM(C11:C18)", FMT_USD0, C_KPI_BG, C_TEXT_DARK),
        ("D", "F", "Lowest-Cost Tier Selected Total", "=SUM(J11:J18)", FMT_USD0, C_GREEN_BG, C_GREEN_TXT),
        ("G", "I", "Total Money Saved vs. Impulse New", "=MAX(0,SUM(C11:C18)-SUM(J11:J18))", FMT_USD0, C_GREEN_BG, C_GREEN_TXT),
        ("J", "L", "Cleared 72-Hr Cooling-Off Gate", '=COUNTIF(L11:L18,"APPROVED*")', FMT_INT, C_AMBER_BG, C_AMBER_TXT),
    ]
    for cs, ce, lbl, formula, fmt, bg, fg in kpis:
        ws.merge_cells(f"{cs}7:{ce}7")
        ws.merge_cells(f"{cs}8:{ce}8")
        c_l = ws[f"{cs}7"]
        c_l.value = lbl
        c_l.font = _font(size=9, bold=True, color=C_TEXT_MUTED)
        c_l.fill = _fill(bg)
        c_l.alignment = Alignment(horizontal="center", vertical="center")
        c_l.border = BORDER_KPI

        c_v = ws[f"{cs}8"]
        c_v.value = formula
        c_v.font = _font(size=14, bold=True, color=fg)
        c_v.fill = _fill(bg)
        c_v.alignment = Alignment(horizontal="center", vertical="center")
        c_v.number_format = fmt
        c_v.border = BORDER_CELL

    headers = [
        "Planned Purchase Item",
        "Hard Max\nBudget ($)",
        "Tier 4: Best\nVerified New ($)",
        "Tier 3: Cert.\nRefurb / OpenBox ($)",
        "Tier 2: Repair\nExisting ($)",
        "Tier 1: Can Borrow\nor DIY? (Y/N)",
        "Planned Uses\nin 12 Mo",
        "Hours Waited\n(>=72h)",
        "Recommended Minimum-Cost Tier",
        "Optimal Outlay\n($)",
        "12-Mo $/Use\n($)",
        "72-Hr & Budget Gate Verdict",
    ]
    _style_table_header(ws, 10, headers)

    rows = [
        ("Dyson V15 Cordless Vacuum", 500, 649, 449, 89, "N", 180, 96),
        ("Breville Barista Express BES870XL", 600, 699, 519, 140, "N", 300, 80),
        ("LG C4 65-Inch OLED TV", 1400, 1496, 1199, 0, "N", 365, 48),
        ("Ninja CREAMi NC301", 180, 199, 139, 0, "N", 60, 120),
        ("DEWALT 20V Hammer Drill Kit", 220, 249, 179, 0, "Y", 12, 72),
        ("Herman Miller Aeron Chair", 750, 1495, 620, 110, "N", 250, 100),
        ("Apple MacBook Air M4 13-Inch", 950, 999, 849, 249, "N", 300, 75),
        ("Sony WH-1000XM5 Headphones", 300, 348, 229, 45, "N", 200, 24),
    ]
    for idx, (item, budget, p_new, p_refurb, p_rep, can_diy, uses, hrs) in enumerate(rows, start=11):
        ws.row_dimensions[idx].height = 26
        _style_input(ws.cell(row=idx, column=1, value=item), align="left")
        _style_input(ws.cell(row=idx, column=2, value=budget), FMT_USD0)
        _style_input(ws.cell(row=idx, column=3, value=p_new), FMT_USD0)
        _style_input(ws.cell(row=idx, column=4, value=p_refurb), FMT_USD0)
        _style_input(ws.cell(row=idx, column=5, value=p_rep), FMT_USD0)
        _style_input(ws.cell(row=idx, column=6, value=can_diy), align="center")
        _style_input(ws.cell(row=idx, column=7, value=uses), FMT_INT, align="center")
        _style_input(ws.cell(row=idx, column=8, value=hrs), FMT_INT, align="center")

        c_rec = ws.cell(
            row=idx,
            column=9,
            value=(
                f'=IF(F{idx}="Y","Tier 1: Borrow / DIY ($0)",'
                f'IF(AND(E{idx}>0,E{idx}<=C{idx}*0.5),"Tier 2: Repair Existing",'
                f'IF(AND(D{idx}>0,D{idx}<=C{idx}*0.85),"Tier 3: Certified Refurb","Tier 4: Verified New")))'
            ),
        )
        _style_formula(c_rec, align="center", bg=C_KPI_BG, bold=True)

        c_opt = ws.cell(
            row=idx,
            column=10,
            value=(
                f'=IF(F{idx}="Y",0,'
                f'IF(AND(E{idx}>0,E{idx}<=C{idx}*0.5),E{idx},'
                f'IF(AND(D{idx}>0,D{idx}<=C{idx}*0.85),D{idx},C{idx})))'
            ),
        )
        _style_formula(c_opt, FMT_USD0, bold=True, bg=C_GREEN_BG, color=C_GREEN_TXT)

        c_cpu = ws.cell(row=idx, column=11, value=f"=IF(G{idx}>0,ROUND(J{idx}/G{idx},2),J{idx})")
        _style_formula(c_cpu, FMT_USD)

        c_gate = ws.cell(
            row=idx,
            column=12,
            value=(
                f'=IF(J{idx}=0,"APPROVED - $0 Spend",'
                f'IF(H{idx}<$F$5,"HOLD - Finish 72h Cooling-Off",'
                f'IF(J{idx}>B{idx},"OVER BUDGET - Wait for Drop",'
                f'IF(K{idx}>$I$5,"CAUTION - High $/Use","APPROVED - Proceed"))))'
            ),
        )
        _style_formula(c_gate, align="center", bold=True, bg=C_AMBER_BG, color=C_AMBER_TXT)

    # Totals row (Row 19)
    ws.row_dimensions[19].height = 26
    ws["A19"] = "TOTAL WISHLIST VS. 4-TIER OPTIMAL PLAN"
    _style_formula(ws["A19"], bold=True, bg=C_SUBHEADER_BG, align="left")
    ws["B19"] = "=SUM(B11:B18)"
    ws["C19"] = "=SUM(C11:C18)"
    ws["D19"] = "=SUM(D11:D18)"
    ws["E19"] = "=SUM(E11:E18)"
    ws["F19"] = '=COUNTIF(F11:F18,"Y")&" DIY"'
    ws["G19"] = "=SUM(G11:G18)"
    ws["H19"] = '=COUNTIF(H11:H18,">="&F5)&"/"&COUNTIF(A11:A18,"<>")'
    ws["I19"] = "Savings: $"
    ws["J19"] = "=SUM(J11:J18)"
    ws["K19"] = "=IFERROR(ROUND(J19/MAX(G19,1),2),0)"
    ws["L19"] = '=TEXT(MAX(0,C19-J19),"$#,##0")&" Saved"'
    for col, fmt, align in [
        ("B", FMT_USD0, "right"),
        ("C", FMT_USD0, "right"),
        ("D", FMT_USD0, "right"),
        ("E", FMT_USD0, "right"),
        ("F", None, "center"),
        ("G", FMT_INT, "center"),
        ("H", None, "center"),
        ("I", None, "right"),
        ("J", FMT_USD0, "right"),
        ("K", FMT_USD, "right"),
        ("L", None, "center"),
    ]:
        cell = ws[f"{col}19"]
        _style_formula(cell, fmt, bold=True, bg=C_SUBHEADER_BG, align=align)
        cell.border = BORDER_TOTAL

    _add_footer(ws, 21, 12, "https://midasloot.com/tools")
    ws.freeze_panes = "A11"
    _set_col_widths(
        ws,
        {"A": 32, "B": 13, "C": 14, "D": 15, "E": 14, "F": 14, "G": 13, "H": 13, "I": 24, "J": 14, "K": 13, "L": 26},
    )

    _add_methodology_sheet(
        wb,
        "US Big-Ticket 4-Tier Purchase Checklist",
        "Enforces the 'Do You Really Need It?' 4-Tier Minimum-Cost Ladder before any $150–$1,500 purchase.",
        [
            ("Tier 1: Borrow / DIY ($0)", "If an item is used fewer than ~15 times/year (e.g., pressure washer, hammer drill), borrowing or using a tool library saves 100%."),
            ("Tier 2: Repair Existing (<= 50% Rule)", "If a reliable repair costs <= 50% of a brand-new replacement, repair beats replacement on upfront cash and waste."),
            ("Tier 3: Certified Refurbished (>= 15% Off New)", "When Certified Refurbished or Authorized Open-Box saves >= 15% vs. verified new street price with solid warranty, it becomes the default purchase path."),
            ("72-Hour Cooling-Off Gate", "Prevents flash-sale FOMO and fake countdown traps. Any purchase with Hours Waited < 72 is automatically marked HOLD."),
        ],
        "https://midasloot.com/tools",
    )
    wb.save(out_path)


# ---------------------------------------------------------------------------
# Template 4: 04_Repair_vs_Replace_50Percent_Rule.xlsx
# ---------------------------------------------------------------------------
def build_04_repair_vs_replace_50pct(out_path: Path) -> None:
    wb = Workbook()
    ws = wb.active
    ws.title = "Repair vs Replace"
    _setup_sheet_chrome(
        ws,
        "Home Appliance & Tech — Repair vs. Replace 50% Rule & Risk-Adjusted Break-Even Calculator",
        "Evaluate repair quotes against Certified Refurbished and Brand-New replacements using failure-risk-adjusted annualized cost.",
        max_col=12,
    )

    # Rule parameters (Row 5)
    ws.row_dimensions[5].height = 24
    ws["A5"] = "50% Rule Cost Ceiling:"
    ws.merge_cells("A5:B5")
    _style_formula(ws["A5"], bold=True, bg=C_CERAMIC, align="left")
    ws["C5"] = 0.50
    _style_input(ws["C5"], FMT_PCT, align="center")

    ws["D5"] = "Refurb Advantage Margin:"
    ws.merge_cells("D5:E5")
    _style_formula(ws["D5"], bold=True, bg=C_CERAMIC, align="left")
    ws["F5"] = 0.92
    _style_input(ws["F5"], FMT_PCT, align="center")

    ws["G5"] = "Repairs Recommended:"
    ws.merge_cells("G5:H5")
    _style_formula(ws["G5"], bold=True, bg=C_CERAMIC, align="right")
    ws["I5"] = '=COUNTIF(L11:L18,"REPAIR*")'
    _style_formula(ws["I5"], FMT_INT, bold=True, bg=C_GREEN_BG, color=C_GREEN_TXT, align="center")

    ws["J5"] = "Cash Saved via Repair:"
    _style_formula(ws["J5"], bold=True, bg=C_CERAMIC, align="right")
    ws["K5"] = '=SUMIF(L11:L18,"REPAIR*",F11:F18)-SUMIF(L11:L18,"REPAIR*",B11:B18)'
    ws.merge_cells("K5:L5")
    _style_formula(ws["K5"], FMT_USD0, bold=True, bg=C_GREEN_BG, color=C_GREEN_TXT, align="center")

    # KPI Cards (Rows 7-8)
    ws.row_dimensions[7].height = 20
    ws.row_dimensions[8].height = 28
    kpis = [
        ("A", "C", "Total Repair Quotes Evaluated", "=SUM(B11:B18)", FMT_USD0, C_KPI_BG, C_TEXT_DARK),
        ("D", "F", "Total Brand-New Replacement Cost", "=SUM(F11:F18)", FMT_USD0, C_KPI_BG, C_TEXT_DARK),
        ("G", "I", "Avg Repair-to-New Ratio", "=IFERROR(AVERAGE(I11:I18),0)", FMT_PCT, C_AMBER_BG, C_AMBER_TXT),
        ("J", "L", "Optimal Strategy Annualized Sum", "=SUM(K11:K18)", FMT_USD0, C_GREEN_BG, C_GREEN_TXT),
    ]
    for cs, ce, lbl, formula, fmt, bg, fg in kpis:
        ws.merge_cells(f"{cs}7:{ce}7")
        ws.merge_cells(f"{cs}8:{ce}8")
        c_l = ws[f"{cs}7"]
        c_l.value = lbl
        c_l.font = _font(size=9, bold=True, color=C_TEXT_MUTED)
        c_l.fill = _fill(bg)
        c_l.alignment = Alignment(horizontal="center", vertical="center")
        c_l.border = BORDER_KPI

        c_v = ws[f"{cs}8"]
        c_v.value = formula
        c_v.font = _font(size=14, bold=True, color=fg)
        c_v.fill = _fill(bg)
        c_v.alignment = Alignment(horizontal="center", vertical="center")
        c_v.number_format = fmt
        c_v.border = BORDER_CELL

    headers = [
        "Appliance / Device",
        "Repair Quote\n($)",
        "Extra Life\nfrom Repair (Yrs)",
        "Repeat Failure\nRisk (%)",
        "Cert. Refurb\nPrice ($)",
        "Brand-New\nPrice ($)",
        "New Unit\nLifespan (Yrs)",
        "Risk-Adj.\nRepair $/Yr",
        "Repair % of\nNew Price",
        "Break-Even\nMonths",
        "Best Annualized\nCost ($/Yr)",
        "Decision Verdict",
    ]
    _style_table_header(ws, 10, headers)

    items = [
        ("Dyson V15 Battery Pack", 89, 3.0, 0.10, 449, 649, 6.0),
        ("Breville BES870XL Water Pump", 125, 3.5, 0.15, 519, 699, 7.0),
        ("Front-Load Washer Drain Pump", 240, 4.0, 0.15, 650, 999, 9.0),
        ("Refrigerator Compressor (9 yrs old)", 780, 3.0, 0.35, 1150, 1599, 11.0),
        ("MacBook Air Battery Replacement", 159, 3.5, 0.05, 849, 1099, 6.0),
        ("iPhone OLED Screen (Out of Warranty)", 329, 2.5, 0.10, 529, 799, 5.0),
        ("KitchenAid Mixer Worm Gear (DIY)", 28, 6.0, 0.05, 299, 449, 15.0),
        ("Dishwasher Control Board", 410, 3.0, 0.25, 520, 749, 8.0),
    ]
    for idx, (name, rep, ext_yrs, risk, refurb, new_p, new_yrs) in enumerate(items, start=11):
        ws.row_dimensions[idx].height = 26
        _style_input(ws.cell(row=idx, column=1, value=name), align="left")
        _style_input(ws.cell(row=idx, column=2, value=rep), FMT_USD0)
        _style_input(ws.cell(row=idx, column=3, value=ext_yrs), FMT_DEC1, align="center")
        _style_input(ws.cell(row=idx, column=4, value=risk), FMT_PCT, align="center")
        _style_input(ws.cell(row=idx, column=5, value=refurb), FMT_USD0)
        _style_input(ws.cell(row=idx, column=6, value=new_p), FMT_USD0)
        _style_input(ws.cell(row=idx, column=7, value=new_yrs), FMT_DEC1, align="center")

        # H: Risk-adjusted repair $/yr = repair / MAX(0.25, ext_yrs * (1 - risk * 0.5))
        c_h = ws.cell(row=idx, column=8, value=f"=ROUND(B{idx}/MAX(0.25,C{idx}*(1-D{idx}*0.5)),2)")
        _style_formula(c_h, FMT_USD)

        # I: Repair % of new price
        c_i = ws.cell(row=idx, column=9, value=f"=IFERROR(B{idx}/F{idx},0)")
        _style_formula(c_i, FMT_PCT)

        # J: Break-even months = repair / ((new_p / new_yrs) / 12)
        c_j = ws.cell(row=idx, column=10, value=f"=IFERROR(ROUND(B{idx}/((F{idx}/G{idx})/12),1),0)")
        _style_formula(c_j, FMT_DEC1, align="center")

        # K: Best annualized cost across Repair, Cert Refurb (0.85 * new_yrs), New
        c_k = ws.cell(
            row=idx,
            column=11,
            value=f"=ROUND(MIN(H{idx},IF(E{idx}>0,E{idx}/MAX(0.5,G{idx}*0.85),999999),F{idx}/G{idx}),2)",
        )
        _style_formula(c_k, FMT_USD, bold=True, bg=C_KPI_BG)

        # L: Exact 4-tier Repair vs Refurb vs New decision matching public-goods/tco-formulas
        c_l = ws.cell(
            row=idx,
            column=12,
            value=(
                f'=IF(B{idx}=0,"KEEP / $0 DIY",'
                f'IF(AND(B{idx}<=F{idx}*$C$5,H{idx}<=F{idx}/G{idx},OR(E{idx}<=0,H{idx}<=E{idx}/MAX(0.5,G{idx}*0.85))),"REPAIR (Passes 50% Rule)",'
                f'IF(AND(E{idx}>0,(E{idx}/MAX(0.5,G{idx}*0.85))<(F{idx}/G{idx})*$F$5),"BUY CERTIFIED REFURB","REPLACE WITH NEW")))'
            ),
        )
        _style_formula(c_l, align="center", bold=True, bg=C_GREEN_BG, color=C_GREEN_TXT)

    _add_footer(ws, 20, 12, "https://midasloot.com/tools/dyson-battery-repair-vs-refurb-calculator")
    ws.freeze_panes = "A11"
    _set_col_widths(
        ws,
        {"A": 34, "B": 13, "C": 14, "D": 13, "E": 13, "F": 13, "G": 13, "H": 14, "I": 13, "J": 12, "K": 15, "L": 24},
    )

    _add_methodology_sheet(
        wb,
        "Repair vs Replace 50% Rule Calculator",
        "Implements MidasLoot's open-source evaluateRepairVsReplace() risk-adjusted annualized comparison.",
        [
            ("Effective Repair Lifespan", "E[life] = Extended_Years * (1 - Failure_Risk * 0.5). Penalizes risky repairs on aging compressors or motherboards."),
            ("50% Rule Gate", "Repair must be <= 50% of brand-new replacement price AND deliver lower risk-adjusted annualized cost than both Certified Refurb and Brand New."),
            ("Certified Refurb Lifespan Assumption", "Defaults to 85% of a brand-new unit's expected lifespan, requiring an 8% annualized cost advantage (0.92x multiplier) to beat buying new."),
            ("Break-Even Months", "Months you must keep the repaired item to recoup the repair outlay compared to amortizing a brand-new replacement."),
        ],
        "https://midasloot.com/tools/dyson-battery-repair-vs-refurb-calculator",
    )
    wb.save(out_path)


# ---------------------------------------------------------------------------
# Template 5: 05_Rent_vs_Buy_Payback_Tracker.xlsx
# ---------------------------------------------------------------------------
def build_05_rent_vs_buy_payback(out_path: Path) -> None:
    wb = Workbook()
    ws = wb.active
    ws.title = "Rent vs Buy Payback"
    _setup_sheet_chrome(
        ws,
        "Rent / Subscription vs. Buy-Outright Payback Months & 3-Year Net Savings Tracker",
        "Calculate exact break-even months for ISP modem/router rentals, cloud storage vs. NAS, daily cafe lattes vs. home espresso, and recurring rentals.",
        max_col=11,
    )

    # Global horizon (Row 5)
    ws.row_dimensions[5].height = 24
    ws["A5"] = "Default Evaluation Horizon (Months):"
    ws.merge_cells("A5:B5")
    _style_formula(ws["A5"], bold=True, bg=C_CERAMIC, align="left")
    ws["C5"] = 36
    _style_input(ws["C5"], FMT_INT, align="center")

    ws["D5"] = "Fast-Payback Threshold (% of Horizon):"
    ws.merge_cells("D5:E5")
    _style_formula(ws["D5"], bold=True, bg=C_CERAMIC, align="left")
    ws["F5"] = 0.50
    _style_input(ws["F5"], FMT_PCT, align="center")

    ws["G5"] = "Buy-Outright Winners:"
    ws.merge_cells("G5:H5")
    _style_formula(ws["G5"], bold=True, bg=C_CERAMIC, align="right")
    ws["I5"] = '=COUNTIF(K11:K18,"BUY*")'
    _style_formula(ws["I5"], FMT_INT, bold=True, bg=C_GREEN_BG, color=C_GREEN_TXT, align="center")

    ws["J5"] = "Avg Payback (Mo):"
    _style_formula(ws["J5"], bold=True, bg=C_CERAMIC, align="right")
    ws["K5"] = "=IFERROR(ROUND(AVERAGE(G11:G18),1),0)"
    _style_formula(ws["K5"], FMT_DEC1, bold=True, bg=C_KPI_BG, align="center")

    # KPI Cards (Rows 7-8)
    ws.row_dimensions[7].height = 20
    ws.row_dimensions[8].height = 28
    kpis = [
        ("A", "C", "Total Horizon Cost if Renting / Paying Fee", "=SUM(H11:H18)", FMT_USD0, C_RED_BG, C_RED_TXT),
        ("D", "F", "Total Horizon Cost if Buying Outright", "=SUM(I11:I18)", FMT_USD0, C_KPI_BG, C_TEXT_DARK),
        ("G", "I", "Net Horizon Savings from Buy-Outright", "=SUMIF(J11:J18,\">0\",J11:J18)", FMT_USD0, C_GREEN_BG, C_GREEN_TXT),
        ("J", "K", "Total Upfront Buyout Needed", "=SUM(C11:C18)", FMT_USD0, C_KPI_BG, C_OBSIDIAN),
    ]
    for cs, ce, lbl, formula, fmt, bg, fg in kpis:
        ws.merge_cells(f"{cs}7:{ce}7")
        ws.merge_cells(f"{cs}8:{ce}8")
        c_l = ws[f"{cs}7"]
        c_l.value = lbl
        c_l.font = _font(size=9, bold=True, color=C_TEXT_MUTED)
        c_l.fill = _fill(bg)
        c_l.alignment = Alignment(horizontal="center", vertical="center")
        c_l.border = BORDER_KPI

        c_v = ws[f"{cs}8"]
        c_v.value = formula
        c_v.font = _font(size=14, bold=True, color=fg)
        c_v.fill = _fill(bg)
        c_v.alignment = Alignment(horizontal="center", vertical="center")
        c_v.number_format = fmt
        c_v.border = BORDER_CELL

    headers = [
        "Recurring Fee vs. Owned Hardware Scenario",
        "Monthly Rent /\nSub Fee ($)",
        "Buyout Hardware\nCost ($)",
        "Owned Monthly\nUpkeep/Consumables ($)",
        "Horizon\n(Months)",
        "Net Monthly\nSavings ($)",
        "Payback\n(Months)",
        "Total Rent Cost\n(Horizon $)",
        "Total Buy Cost\n(Horizon $)",
        "Net Horizon\nSavings ($)",
        "Verdict",
    ]
    _style_table_header(ws, 10, headers)

    scenarios = [
        ("ISP Modem & Wi-Fi Router Rental vs. Own DOCSIS 3.1 + Router", 15.00, 179.00, 0.50, 36),
        ("Cloud 2TB Storage Subscription vs. 2-Bay Home NAS", 9.99, 349.00, 1.50, 36),
        ("Daily Cafe Lattes (20/mo @ $5.75) vs. Home Espresso Setup", 115.00, 549.00, 28.00, 36),
        ("Security Camera Cloud Plan vs. Local NVR Storage", 12.00, 240.00, 0.50, 36),
        ("Bottled Sparkling Water vs. Countertop Carbonator + CO2", 36.00, 119.00, 11.00, 36),
        ("Gym Membership vs. Adjustable Dumbbells + Bench", 55.00, 499.00, 0.00, 36),
        ("Creative Suite Monthly Sub vs. Perpetual Desktop License", 59.99, 169.00, 0.00, 24),
        ("Occasional Pressure Washer Rental (2x/yr) vs. Buying Unit", 12.00, 329.00, 3.00, 24),
    ]
    for idx, (name, m_fee, buyout, upkeep, horizon) in enumerate(scenarios, start=11):
        ws.row_dimensions[idx].height = 26
        _style_input(ws.cell(row=idx, column=1, value=name), align="left")
        _style_input(ws.cell(row=idx, column=2, value=m_fee), FMT_USD)
        _style_input(ws.cell(row=idx, column=3, value=buyout), FMT_USD)
        _style_input(ws.cell(row=idx, column=4, value=upkeep), FMT_USD)
        _style_input(ws.cell(row=idx, column=5, value=horizon), FMT_INT, align="center")

        # F: Net monthly savings
        c_f = ws.cell(row=idx, column=6, value=f"=ROUND(B{idx}-D{idx},2)")
        _style_formula(c_f, FMT_USD)

        # G: Payback months
        c_g = ws.cell(row=idx, column=7, value=f'=IF(F{idx}>0,ROUND(C{idx}/F{idx},1),"Never")')
        _style_formula(c_g, FMT_DEC1, bold=True, align="center", bg=C_KPI_BG)

        # H: Total rent cost
        c_h = ws.cell(row=idx, column=8, value=f"=ROUND(B{idx}*E{idx},2)")
        _style_formula(c_h, FMT_USD0)

        # I: Total buy cost
        c_i = ws.cell(row=idx, column=9, value=f"=ROUND(C{idx}+D{idx}*E{idx},2)")
        _style_formula(c_i, FMT_USD0)

        # J: Net horizon savings
        c_j = ws.cell(row=idx, column=10, value=f"=ROUND(H{idx}-I{idx},2)")
        _style_formula(c_j, FMT_USD0, bold=True, bg=C_GREEN_BG, color=C_GREEN_TXT)

        # K: Verdict matching public-goods/tco-formulas evaluateRentVsBuy
        c_k = ws.cell(
            row=idx,
            column=11,
            value=f'=IF(OR(F{idx}<=0,J{idx}<=0),"KEEP RENTING",IF(G{idx}<=E{idx}*$F$5,"BUY OUTRIGHT","BUY USED / REFURB"))',
        )
        _style_formula(c_k, align="center", bold=True, bg=C_KPI_BG)

    # Totals row (Row 19)
    ws.row_dimensions[19].height = 26
    ws["A19"] = "TOTAL PORTFOLIO COMPARISON"
    _style_formula(ws["A19"], bold=True, bg=C_SUBHEADER_BG, align="left")
    ws["B19"] = "=SUM(B11:B18)"
    ws["C19"] = "=SUM(C11:C18)"
    ws["D19"] = "=SUM(D11:D18)"
    ws["E19"] = "=ROUND(AVERAGE(E11:E18),0)"
    ws["F19"] = "=SUM(F11:F18)"
    ws["G19"] = "=IFERROR(ROUND(C19/MAX(F19,0.01),1),0)"
    ws["H19"] = "=SUM(H11:H18)"
    ws["I19"] = "=SUM(I11:I18)"
    ws["J19"] = "=SUM(J11:J18)"
    ws["K19"] = '=COUNTIF(K11:K18,"BUY*")&" Buy / "&COUNTIF(K11:K18,"KEEP*")&" Rent"'
    for col, fmt, align in [
        ("B", FMT_USD, "right"),
        ("C", FMT_USD0, "right"),
        ("D", FMT_USD, "right"),
        ("E", FMT_INT, "center"),
        ("F", FMT_USD, "right"),
        ("G", FMT_DEC1, "center"),
        ("H", FMT_USD0, "right"),
        ("I", FMT_USD0, "right"),
        ("J", FMT_USD0, "right"),
        ("K", None, "center"),
    ]:
        cell = ws[f"{col}19"]
        _style_formula(cell, fmt, bold=True, bg=C_SUBHEADER_BG, align=align)
        cell.border = BORDER_TOTAL

    _add_footer(ws, 21, 11, "https://midasloot.com/tools/cafe-latte-vs-home-espresso-payback-calculator")
    ws.freeze_panes = "A11"
    _set_col_widths(
        ws,
        {"A": 42, "B": 13, "C": 14, "D": 15, "E": 11, "F": 13, "G": 12, "H": 14, "I": 14, "J": 14, "K": 18},
    )

    _add_methodology_sheet(
        wb,
        "Rent vs Buy Payback Tracker",
        "Implements MidasLoot's open-source evaluateRentVsBuy() payback months and horizon savings math.",
        [
            ("Net Monthly Savings", "Monthly_Rent_or_Sub_Fee - Owned_Monthly_Upkeep (e.g., coffee beans, electricity, filters, or CO2 refills)."),
            ("Payback Months", "Buyout_Hardware_Cost / Net_Monthly_Savings. Displays 'Never' when owned upkeep equals or exceeds the rental fee."),
            ("Verdict Logic", "If Net Horizon Savings <= 0 -> KEEP RENTING. If Payback <= 50% of Horizon -> BUY OUTRIGHT. Otherwise -> BUY USED / REFURB to shrink payback."),
            ("Honest Upkeep Accounting", "Prevents 'free home coffee' myths by forcing explicit monthly bean, filter, and electricity inputs."),
        ],
        "https://midasloot.com/tools/cafe-latte-vs-home-espresso-payback-calculator",
    )
    wb.save(out_path)


TEMPLATES = [
    ("01_US_Zombie_Subscription_Audit.xlsx", build_01_zombie_subscription_audit),
    ("02_New_vs_Certified_Refurb_TCO_Comparator.xlsx", build_02_new_vs_refurb_tco),
    ("03_Big_Ticket_4Tier_Purchase_Checklist.xlsx", build_03_big_ticket_4tier_checklist),
    ("04_Repair_vs_Replace_50Percent_Rule.xlsx", build_04_repair_vs_replace_50pct),
    ("05_Rent_vs_Buy_Payback_Tracker.xlsx", build_05_rent_vs_buy_payback),
]


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for filename, builder in TEMPLATES:
        target = OUT_DIR / filename
        builder(target)
        print(f"[generated] {target.name} ({target.stat().st_size:,} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
