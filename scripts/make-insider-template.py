from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.utils import get_column_letter

# Generates the BLANK Insider picks template (dropdowns, Coverage sheet, How to fill).
# Run from anywhere:  python3 scripts/make-insider-template.py
# It never touches the real data file; set OUT=... to write somewhere else.
import os
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get("OUT", os.path.join(REPO, "data", "insider-picks-template.xlsx"))
FIRST, LAST = 3, 300  # data rows (row 2 = example)

F = "Arial"
hdr_font = Font(name=F, bold=True, color="FFFFFF", size=10)
hdr_fill = PatternFill("solid", fgColor="3B3355")
req_fill = PatternFill("solid", fgColor="5B4B8A")
ex_font = Font(name=F, italic=True, color="7F7F7F", size=10)
body = Font(name=F, size=10)
input_fill = PatternFill("solid", fgColor="FFF8E1")
thin = Side(style="thin", color="D9D9D9")
border = Border(left=thin, right=thin, top=thin, bottom=thin)

lists = {
    "Zone": ["Central", "North", "East", "South", "West"],
    "PlaceType": ["restaurant", "wine-bar", "cocktail-bar", "pub"],
    "CuisineGroup": ["British & Irish", "French", "Italian & pizza", "Spanish & Portuguese",
                     "Greek & Middle Eastern", "Indian & South Asian", "Chinese", "Japanese",
                     "Korean", "Southeast Asian", "African & Caribbean", "Latin American",
                     "American & burgers", "Modern & global", "Small plates & snacks", "Bar"],
    "Occasion": ["date-night", "special-occasion", "friends-night-out", "family", "just-me"],
    "YesNo": ["yes", "no"],
    "Price": ["£", "££", "£££", "££££"],
    "BookingLabel": ["Book a table on their site", "Visit website", "No button"],
}

# (header, list key or None, required, width, example)
cols = [
    ("Name", None, True, 26, "(EXAMPLE) The Candle Room"),
    ("Passes the rule?", "YesNo", True, 11, "yes"),
    ("Neighbourhood", None, True, 16, "Soho"),
    ("Zone", "Zone", True, 10, "Central"),
    ("Zone 2 (borderline only)", "Zone", False, 12, ""),
    ("Place type", "PlaceType", True, 13, "wine-bar"),
    ("Cuisine group", "CuisineGroup", False, 20, "Small plates & snacks"),
    ("Cuisine label", None, False, 16, "Wine bar plates"),
    ("Occasion 1", "Occasion", True, 17, "date-night"),
    ("Occasion 2", "Occasion", False, 17, "friends-night-out"),
    ("Occasion 3", "Occasion", False, 17, ""),
    ("Occasion 4", "Occasion", False, 17, ""),
    ("Occasion 5", "Occasion", False, 17, ""),
    ("Price band", "Price", True, 10, "££"),
    ("Website", None, True, 28, "https://example.com"),
    ("Booking link", None, False, 28, "https://example.com/book"),
    ("Button label", "BookingLabel", True, 22, "Book a table on their site"),
    ("Own photo?", "YesNo", True, 10, "no"),
    ("Your note (why you love it / why it fails)", None, True, 44,
     "Tiny candlelit room with a long wine list, the kind of place you whisper about."),
    ("Occasions suggested by Claude?", "YesNo", False, 16, ""),
]

wb = Workbook()

# ---------- How to fill ----------
ins = wb.active
ins.title = "How to fill"
lines = [
    ("iknowaplace — Insider picks template", Font(name=F, bold=True, size=14)),
    ("", body),
    ("1. Fill in one place per row on the 'Picks' sheet, starting at row 3.", body),
    ("2. Row 2 is an EXAMPLE (grey). Leave it or delete it; it is not counted.", body),
    ("3. Purple headers = required for places that pass the rule. Lighter headers = optional.", body),
    ("4. Cells with a dropdown only accept the listed values (tap the cell to pick).", body),
    ("5. Free-text columns: Name, Neighbourhood, Cuisine label, Website, Booking link, Your note.", body),
    ("6. Check the 'Coverage' sheet to see which targets are still missing.", body),
    ("", body),
    ("Entry rule", Font(name=F, bold=True, size=11)),
    ("• Only add places with low, warm light (candles or lamps) AND a romantic or intimate feel. Candlelit is a must; noise doesn't matter.", body),
    ("• Restaurants, wine bars, cocktail bars and pubs only. No cafés, brunch spots, pop-ups or supper clubs.", body),
    ("", body),
    ("Test places that FAIL the rule (about 5)", Font(name=F, bold=True, size=11)),
    ("• Set 'Passes the rule?' to no. These are never shown on the site; they test that the AI rejects them.", body),
    ("• Good examples: romantic but brightly lit (no candles); candlelit but neither romantic nor intimate (e.g. a chain steakhouse).", body),
    ("• For 'no' rows, only fill in Name, Passes the rule?, Neighbourhood, Zone, Place type, Website and Your note (say why it fails).", body),
    ("• Coverage targets count only 'yes' rows.", body),
    ("", body),
    ("Tagging rules", Font(name=F, bold=True, size=11)),
    ("• Occasions: every one the place suits (at least 1). See docs/PRODUCT.md for when each applies.", body),
    ("• just-me on every place, unless it's known not to seat one person (a minimum of two, or a menu priced per couple).", body),
    ("• Wine and cocktail bars: Cuisine group and label = Bar. Pubs: use their food's cuisine.", body),
    ("• Borderline neighbourhood: main zone in Zone, the other in Zone 2. Chains: one row per branch, named 'Brand Neighbourhood'.", body),
    ("• Pick places that have their own website (the AI is tested against these).", body),
    ("• Include some tricky ones, e.g. loud but candlelit and romantic, or intimate but not romantic.", body),
    ("• Google Place ID is filled in later by the pipeline — no need to find it.", body),
    ("• Never guess: leave a cell blank when unsure.", body),
    ("", body),
    ("Definitions: see docs/PRODUCT.md → Vocabulary.", body),
    ("Best opened in Excel or Google Sheets (dropdowns may not show in all apps).", body),
]
for i, (t, fnt) in enumerate(lines, start=1):
    c = ins.cell(row=i, column=1, value=t)
    c.font = fnt
ins.column_dimensions["A"].width = 100

# ---------- Lists ----------
ls = wb.create_sheet("Lists")
ranges = {}
for ci, (key, vals) in enumerate(lists.items(), start=1):
    col = get_column_letter(ci)
    h = ls.cell(row=1, column=ci, value=key)
    h.font = hdr_font
    h.fill = hdr_fill
    for ri, v in enumerate(vals, start=2):
        ls.cell(row=ri, column=ci, value=v).font = body
    ranges[key] = f"=Lists!${col}$2:${col}${len(vals) + 1}"
    ls.column_dimensions[col].width = max(14, max(len(v) for v in vals) + 2)

# ---------- Picks ----------
ws = wb.create_sheet("Picks", 0)
for ci, (name, key, req, width, ex) in enumerate(cols, start=1):
    col = get_column_letter(ci)
    h = ws.cell(row=1, column=ci, value=name + (" *" if req else ""))
    h.font = hdr_font
    h.fill = req_fill if req else hdr_fill
    h.alignment = Alignment(wrap_text=True, vertical="center")
    h.border = border
    e = ws.cell(row=2, column=ci, value=ex if ex != "" else None)
    e.font = ex_font
    e.border = border
    ws.column_dimensions[col].width = width
    for r in range(FIRST, LAST + 1):
        c = ws.cell(row=r, column=ci)
        c.font = body
        c.fill = input_fill
        c.border = border
        if name.startswith("Your note"):
            c.alignment = Alignment(wrap_text=True, vertical="top")
    if key:
        dv = DataValidation(type="list", formula1=ranges[key], allow_blank=True,
                            showErrorMessage=True, errorTitle="Not in the list",
                            error="Please pick a value from the dropdown.")
        ws.add_data_validation(dv)
        dv.add(f"{col}2:{col}{LAST}")
ws.row_dimensions[1].height = 32
ws.freeze_panes = "B3"

col_of = {name: get_column_letter(i) for i, (name, *_ ) in enumerate(cols, start=1)}

def rng(name):
    c = col_of[name]
    return f"Picks!${c}${FIRST}:${c}${LAST}"

# ---------- Coverage ----------
cv = wb.create_sheet("Coverage", 1)
cv.column_dimensions["A"].width = 30
for c in "BCD":
    cv.column_dimensions[c].width = 14
row = 1
cv.cell(row=row, column=1, value="Coverage check (counts only places that pass the rule; example row excluded)").font = Font(name=F, bold=True, size=12)
row += 2

def header(title):
    global row
    for ci, t in enumerate([title, "Count", "Target", "Status"], start=1):
        c = cv.cell(row=row, column=ci, value=t)
        c.font = hdr_font
        c.fill = hdr_fill
    row += 1

def line(label, formula, target):
    global row
    cv.cell(row=row, column=1, value=label).font = body
    cv.cell(row=row, column=2, value=formula).font = body
    t = cv.cell(row=row, column=3, value=target)
    t.font = Font(name=F, size=10, color="0000FF")
    cv.cell(row=row, column=4,
            value=f'=IF(B{row}>=C{row},"✓","need "&(C{row}-B{row})&" more")').font = body
    row += 1

PASS = rng("Passes the rule?")

def cy(col, val):
    """Count rows where column = val AND the place passes the rule."""
    return f'COUNTIFS({rng(col)},"{val}",{PASS},"yes")'

header("Total")
line("Places that pass the rule (yes)", f'=COUNTIF({PASS},"yes")', 20)
line("Test places that fail (no)", f'=COUNTIF({PASS},"no")', 5)
row += 1

header("Occasions (any column)")
for o in lists["Occasion"]:
    line(o, "=" + "+".join(cy(f"Occasion {i}", o) for i in range(1, 6)), 4)
row += 1

header("Zones (Zone or Zone 2)")
for z in lists["Zone"]:
    line(z, "=" + cy("Zone", z) + "+" + cy("Zone 2 (borderline only)", z), 3)
row += 1

header("Place type")
for t in ["restaurant", "pub"]:
    cv.cell(row=row, column=1, value=t).font = body
    cv.cell(row=row, column=2, value="=" + cy("Place type", t)).font = body
    cv.cell(row=row, column=4, value="no minimum").font = body
    row += 1
for t in ["wine-bar", "cocktail-bar"]:
    line(t, "=" + cy("Place type", t), 3)
row += 1

header("Price bands")
first_price = row
for p in lists["Price"]:
    cv.cell(row=row, column=1, value=p).font = body
    cv.cell(row=row, column=2, value="=" + cy("Price band", p)).font = body
    row += 1
line("Bands used (at least 1 place)", f'=COUNTIF(B{first_price}:B{row-1},">0")', 3)

cv.cell(row=row + 1, column=1,
        value="Targets (blue) come from docs/PRODUCT.md → Insider picks coverage targets.").font = ex_font

from openpyxl.workbook.properties import CalcProperties
wb.calculation = CalcProperties(fullCalcOnLoad=True)
wb.save(OUT)
print("saved", OUT)
