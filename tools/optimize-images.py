"""
OPTIMASI GAMBAR -> WebP
-----------------------
Mengubah semua .jpg / .jpeg / .png di assets/img (termasuk subfolder) menjadi .webp
(kualitas 80, lebar maks 1920px), lalu memperbarui path gambar di:
  - index.html                 (atribut src="..." dan <image href="...">)
  - assets/data/projects.json  (daftar "images")

File asli TIDAK dihapus. Yang dilewati:
  - logo.png  (favicon)
  - gambar og:image di <head> (preview LinkedIn/WhatsApp tetap memakai JPG/PNG)

Cara pakai (dari folder project, butuh Python 3):
  pip install pillow
  python tools/optimize-images.py
"""

import json
import re
import sys
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    sys.exit("Pillow belum terpasang. Jalankan dulu:  pip install pillow")

ROOT = Path(__file__).resolve().parent.parent
IMG_DIR = ROOT / "assets" / "img"
INDEX = ROOT / "index.html"
PROJECTS = ROOT / "assets" / "data" / "projects.json"

SKIP = {"logo.png"}
QUALITY = 80
MAX_WIDTH = 1920


def convert(path: Path) -> Path:
    """Simpan versi .webp di sebelah file asli, kembalikan path-nya."""
    out = path.with_suffix(".webp")
    with Image.open(path) as im:
        if im.mode in ("P", "LA"):
            im = im.convert("RGBA")
        elif im.mode not in ("RGB", "RGBA"):
            im = im.convert("RGB")
        if im.width > MAX_WIDTH:
            im = im.resize((MAX_WIDTH, round(im.height * MAX_WIDTH / im.width)), Image.LANCZOS)
        im.save(out, "WEBP", quality=QUALITY, method=6)
    return out


def kb(n: int) -> str:
    return f"{n / 1024:,.0f} KB"


def main() -> None:
    if not IMG_DIR.exists():
        sys.exit(f"Folder tidak ditemukan: {IMG_DIR}")

    converted = {}  # "assets/img/x.jpg" -> "assets/img/x.webp"
    before = after = 0

    for path in sorted(IMG_DIR.rglob("*")):
        if path.suffix.lower() not in (".jpg", ".jpeg", ".png") or path.name in SKIP:
            continue
        out = convert(path)
        a, b = path.stat().st_size, out.stat().st_size
        before += a
        after += b
        rel_old = path.relative_to(ROOT).as_posix()
        converted[rel_old] = out.relative_to(ROOT).as_posix()
        print(f"  {rel_old:60} {kb(a):>9} -> {kb(b):>9}  (-{100 - b * 100 // max(a, 1)}%)")

    if not converted:
        print("Tidak ada gambar yang perlu dikonversi.")
        return

    # --- index.html: hanya src="..." dan href="..." pada <image>, bukan og:image
    html = INDEX.read_text(encoding="utf-8")
    for old, new in converted.items():
        html = re.sub(rf'(\bsrc="){re.escape(old)}"', rf'\g<1>{new}"', html)
        html = re.sub(rf'(<image\b[^>]*\bhref="){re.escape(old)}"', rf'\g<1>{new}"', html)
    INDEX.write_text(html, encoding="utf-8")

    # --- projects.json: daftar images
    if PROJECTS.exists():
        data = json.loads(PROJECTS.read_text(encoding="utf-8"))
        for p in data.get("projects", []):
            p["images"] = [converted.get(src, src) for src in p.get("images", [])]
        PROJECTS.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(f"\nSelesai: {len(converted)} gambar, total {kb(before)} -> {kb(after)} "
          f"(hemat {100 - after * 100 // max(before, 1)}%).")
    print("index.html dan projects.json sudah diperbarui. File asli tetap disimpan.")


if __name__ == "__main__":
    main()
