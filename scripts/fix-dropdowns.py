# Rebuilds every dropdown in the Insider picks sheet and the AI review sheet.
#
#   python3 scripts/fix-dropdowns.py              (every sheet, all review rounds included)
#   python3 scripts/fix-dropdowns.py data/insider-picks.xlsx
#   python3 scripts/fix-dropdowns.py pipeline/reviews/review-2026-12-03.xlsx
#
# Why this exists: when Excel saves a sheet, it may store dropdowns in a newer format
# that openpyxl (the Python library used to edit the sheets) can't read, so any openpyxl
# edit silently drops every dropdown. Run this after every scripted edit of a sheet.
# Dropdowns point at the "Lists" tab, so the allowed values always come from there.
# Close the file in Excel first.

import glob
import os
import sys
import warnings

import openpyxl
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

warnings.filterwarnings("ignore", message="Data Validation extension")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAST_ROW = 300

# For each sheet: the tab name, and which Lists column each header uses.
# Headers are matched by their start, like the converter does.
SHEETS = {
    "data/insider-picks.xlsx": ("Picks", {
        "Passes the rule?": "YesNo",
        "Zone *": "Zone",
        "Zone 2": "Zone",
        "Place type": "PlaceType",
        "Cuisine group": "CuisineGroup",
        "Occasion ": "Occasion",
        "Price band": "Price",
        "Button label": "BookingLabel",
        "Own photo?": "YesNo",
        "Has Claude suggestions?": "YesNo",
        "Insider's pick?": "YesNo",
    }),
    "pipeline/reviews/review.xlsx": ("Review", {
        "Your decision": "Decision",
        "Zone *": "Zone",
        "Zone 2": "Zone",
        "Place type": "PlaceType",
        "Cuisine group": "CuisineGroup",
        "Occasion ": "Occasion",
        "Price band": "Price",
        "Insider's pick?": "YesNo",
        "Your character score": "Score",
    }),
}


def settings_for(relative_path):
    """Later review rounds (pipeline/reviews/review-<date>.xlsx) share round 1's layout."""
    if relative_path in SHEETS:
        return SHEETS[relative_path]
    if os.path.basename(relative_path).startswith("review-"):
        return SHEETS["pipeline/reviews/review.xlsx"]
    sys.exit(f"Don't know the layout of {relative_path}.")


def all_sheets():
    rounds = sorted(os.path.relpath(f, ROOT) for f in glob.glob(os.path.join(ROOT, "pipeline/reviews/review-*.xlsx")))
    return list(SHEETS.keys()) + rounds


def list_ranges(lists_ws):
    """Maps each list name on the Lists tab to its cell range, e.g. "=Lists!$E$2:$E$3"."""
    ranges = {}
    for c in range(1, lists_ws.max_column + 1):
        name = lists_ws.cell(1, c).value
        if not name:
            continue
        count = sum(1 for r in range(2, lists_ws.max_row + 1) if lists_ws.cell(r, c).value not in (None, ""))
        letter = get_column_letter(c)
        ranges[name] = f"=Lists!${letter}$2:${letter}${count + 1}"
    return ranges


def fix(relative_path):
    path = os.path.join(ROOT, relative_path)
    folder, name = os.path.split(path)
    if os.path.exists(os.path.join(folder, "~$" + name)):
        sys.exit(f"{name} is open in Excel. Save and close it first.")
    tab, mapping = settings_for(relative_path)
    wb = openpyxl.load_workbook(path)
    ws = wb[tab]
    ranges = list_ranges(wb["Lists"])

    ws.data_validations.dataValidation = []
    added = []
    for c in range(1, ws.max_column + 1):
        header = str(ws.cell(1, c).value or "")
        list_name = next((lst for prefix, lst in mapping.items() if header.startswith(prefix)), None)
        if list_name is None:
            continue
        if list_name not in ranges:
            sys.exit(f'No "{list_name}" list on the Lists tab of {name}.')
        dv = DataValidation(type="list", formula1=ranges[list_name], allow_blank=True,
                            showErrorMessage=True, errorTitle="Not in the list",
                            error="Please pick a value from the dropdown.")
        letter = get_column_letter(c)
        dv.add(f"{letter}2:{letter}{LAST_ROW}")
        ws.add_data_validation(dv)
        added.append(f"{letter} ({header.split(' (')[0].rstrip(' *')})")

    wb.save(path)
    print(f"✓ {relative_path}: {len(added)} dropdowns: " + ", ".join(added))


for target in sys.argv[1:] or all_sheets():
    fix(target)
