"""Create a PNG preview of the first page of every PDF in files/posters/.

Usage (from the repository root):
    pip install pymupdf
    python scripts/make_thumbnails.py          # only PDFs without a PNG yet
    python scripts/make_thumbnails.py --force  # redo all of them
"""
import sys
from pathlib import Path

import pymupdf

WIDTH = 900  # pixels; enough for sharp cards and the detail view
ROOT = Path(__file__).resolve().parent.parent
POSTERS = ROOT / "files" / "posters"


def main() -> None:
    force = "--force" in sys.argv
    pdfs = sorted(POSTERS.glob("*.pdf"))
    if not pdfs:
        print(f"No PDFs found in {POSTERS}")
        return
    for pdf in pdfs:
        png = pdf.with_suffix(".png")
        if png.exists() and not force:
            print(f"skip  {png.name} (exists)")
            continue
        with pymupdf.open(pdf) as doc:
            page = doc[0]
            zoom = WIDTH / page.rect.width
            pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), alpha=False)
            pix.save(png)
        print(f"wrote {png.name} ({pix.width}x{pix.height})")


if __name__ == "__main__":
    main()
