"""Remove the "last modified by" name from Excel files before they reach the public repo.

Excel stores the name of whoever last saved a workbook in docProps/core.xml
(<cp:lastModifiedBy>). The repo is public, so we drop that one field and copy every
other part of the file unchanged, byte for byte (dropdowns, formatting and data stay
exactly as they were).

Usage: python3 scripts/strip-xlsx-author.py file1.xlsx [file2.xlsx ...]
Prints the files it changed. Run automatically by .githooks/pre-commit.
"""

import os
import re
import sys
import tempfile
import zipfile

CORE = "docProps/core.xml"
LAST_MODIFIED_BY = re.compile(rb"<cp:lastModifiedBy>.*?</cp:lastModifiedBy>|<cp:lastModifiedBy\s*/>", re.S)


def strip(path: str) -> bool:
    """Rewrite the file without the name. Returns True if it changed."""
    with zipfile.ZipFile(path) as source:
        if CORE not in source.namelist():
            return False
        core = source.read(CORE)
        cleaned = LAST_MODIFIED_BY.sub(b"", core)
        if cleaned == core:
            return False

        # Write a new zip next to the original, then swap it in, so a crash never
        # leaves a half-written workbook behind.
        folder = os.path.dirname(os.path.abspath(path))
        handle, temp_path = tempfile.mkstemp(suffix=".xlsx", dir=folder)
        os.close(handle)
        try:
            with zipfile.ZipFile(temp_path, "w") as target:
                for item in source.infolist():
                    data = cleaned if item.filename == CORE else source.read(item.filename)
                    target.writestr(item, data, compress_type=item.compress_type)
            os.replace(temp_path, path)
        except BaseException:
            os.remove(temp_path)
            raise
    return True


if __name__ == "__main__":
    for file in sys.argv[1:]:
        if strip(file):
            print(f"removed author name: {file}")
