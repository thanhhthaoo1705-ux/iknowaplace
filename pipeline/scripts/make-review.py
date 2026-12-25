"""Draws the review spreadsheet (pipeline/reviews/review.xlsx) from rows prepared by review.ts.

Usage (run for you by `npm run pipeline:review`):
    python3 make-review.py <review-rows.json> <review.xlsx>

Laid out like the Insider picks sheet: one row per place, dropdowns limited to the
locked vocabulary (read from the JSON, so they can't drift from the site), and a
"How to review" tab. All the choosing happens in review.ts; this only draws.
"""

import json
import sys

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

LAST_ROW = 400  # dropdowns reach this far, so rows can be added by hand
HEADER_FILL = PatternFill("solid", fgColor="2B2118")
DECISION_FILL = PatternFill("solid", fgColor="FFF2CC")  # the column to fill in
SPOT_FILL = PatternFill("solid", fgColor="E2EFDA")  # spot-check rows
AI_FONT = Font(color="595959")  # read-only AI context columns

HOW_TO = [
    "iknowaplace — reviewing the AI's suggestions",
    "",
    "Each row is a place the AI found. Places that 'Fill a thin spot' come first (an occasion the site has few",
    "of in that zone, e.g. Special occasion in South), then the strongest suggestions.",
    "1. Open the website link and look at the place (and its photos on Google if you like).",
    "2. Pick 'Your decision': keep / keep but fix tags / reject.",
    "   - keep: it belongs and the tags are right.",
    "   - keep but fix tags: it belongs; change the tag cells (they have dropdowns) before merging.",
    "   - reject: it doesn't pass the rule, or isn't the vibe.",
    "   - leave it blank if you haven't decided: it's skipped and can be merged later.",
    "   Optional: 'Your character score' (1-5): how much personality the room has, in your eyes.",
    "   5 = unmistakable, 4 = clear personality, 3 = pleasant but could be anywhere, 2 = ordinary, 1 = none.",
    "   It's compared with the AI's score (grey column) to tune the AI to your taste.",
    "3. Check the 'why it's on the list' line: it's shown on the site. Rewrite it in your words if you like.",
    "4. A 'Suggested booking page' is the venue's own page: check it's really for booking a table,",
    "   then copy it into 'Booking link'. Only 'Booking link' is used on the site.",
    "5. Green rows are spot checks: places the AI left out, picked at random. If one is great,",
    "   keep it (fill in its tags); that tells us the AI is too strict.",
    "",
    "Grey columns are the AI's evidence, to help you decide. Don't change 'Pipeline key'.",
    "When done: save, close Excel, and run `npm run pipeline:merge`. Nothing is written if a row has a problem.",
]


def main(rows_file: str, out_file: str) -> None:
    with open(rows_file, encoding="utf-8") as f:
        data = json.load(f)
    columns, lists, rows = data["columns"], data["lists"], data["rows"]

    wb = Workbook()
    ws = wb.active
    ws.title = "Review"

    # Header row
    for c, col in enumerate(columns, start=1):
        cell = ws.cell(row=1, column=c, value=col["header"])
        cell.font = Font(bold=True, color="FFFFFF")
        cell.fill = HEADER_FILL
        cell.alignment = Alignment(wrap_text=True, vertical="center")
        ws.column_dimensions[get_column_letter(c)].width = col["width"]
    ws.row_dimensions[1].height = 45
    ws.freeze_panes = "D2"  # keep decision, spot check and name visible while scrolling

    ai_columns = {"thinSpot", "verdict", "confidence", "aiCharacter", "quotes", "photoNotes", "reasons", "warnings", "key"}
    for r, row in enumerate(rows, start=2):
        for c, col in enumerate(columns, start=1):
            value = row[col["key"]]
            if col["key"] == "confidence" and value:
                value = float(value)
            cell = ws.cell(row=r, column=c, value=value or None)
            cell.alignment = Alignment(wrap_text=bool(col.get("wide")), vertical="top")
            if col["key"] in ai_columns:
                cell.font = AI_FONT
            if col["key"] in ("website", "booking", "bookingToCheck") and value:
                cell.hyperlink = value
                cell.font = Font(color="0563C1", underline="single")
            if row["spotCheck"]:
                cell.fill = SPOT_FILL
            elif col["key"] in ("decision", "yourScore"):
                cell.fill = DECISION_FILL

    # The locked lists live on their own tab; dropdowns point at them.
    lists_ws = wb.create_sheet("Lists")
    ranges = {}
    for c, (name, values) in enumerate(lists.items(), start=1):
        letter = get_column_letter(c)
        lists_ws.cell(row=1, column=c, value=name).font = Font(bold=True)
        for r, v in enumerate(values, start=2):
            lists_ws.cell(row=r, column=c, value=v)
        ranges[name] = f"=Lists!${letter}$2:${letter}${len(values) + 1}"
        lists_ws.column_dimensions[letter].width = 22

    for c, col in enumerate(columns, start=1):
        if "list" not in col:
            continue
        dv = DataValidation(
            type="list",
            formula1=ranges[col["list"]],
            allow_blank=True,
            showErrorMessage=True,
            errorTitle="Not in the list",
            error="Please pick a value from the dropdown.",
        )
        letter = get_column_letter(c)
        dv.add(f"{letter}2:{letter}{LAST_ROW}")
        ws.add_data_validation(dv)

    how = wb.create_sheet("How to review", 0)
    for r, line in enumerate(HOW_TO, start=1):
        how.cell(row=r, column=1, value=line).font = Font(bold=(r == 1), size=14 if r == 1 else 11)
    how.column_dimensions["A"].width = 110
    wb.active = 1  # open on the Review tab

    wb.save(out_file)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
