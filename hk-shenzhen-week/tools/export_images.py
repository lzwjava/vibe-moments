#!/usr/bin/env python3
"""Export photo variants for the hk-shenzhen-week page.

Originals live in ~/Downloads: iPhone HEIC files (including the six dish
close-ups from the Shenzhen dinner), a few screenshots, and three photos
shared by other people at the AMD developer day. They are converted to
JPEG here (and only here) so the page never depends on those folders existing.

HEIC is decoded by ImageMagick and every image is auto-oriented, so the pixels
in the repo are already upright — no page depends on an EXIF orientation tag.

    python3 tools/export_images.py
"""
import subprocess
from pathlib import Path

HOME = Path.home()
DL = HOME / "Downloads"

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "images"

# stem -> (source file, max side for the "full" variant, quality)
SOURCES = {
    # 15 December — Tsim Sha Tsui
    "01-room": (DL / "IMG_2018.HEIC", 1600, 78),
    "02-tst-lookup": (DL / "IMG_1922.HEIC", 1600, 78),
    "03-k11": (DL / "IMG_1941.HEIC", 1600, 78),
    "04-remittance": (DL / "IMG_2042.HEIC", 1600, 78),
    "05-tile-wall": (DL / "IMG_2079.HEIC", 1600, 78),
    "06-nathan-road": (DL / "3E649A8A-4AC1-438D-9BA6-D19F2EBAE241.JPG", 1600, 80),
    # 16 December — Causeway Bay / Mong Kok
    "07-beef-brisket": (DL / "IMG_2202.HEIC", 1600, 78),
    "08-haircut-80": (DL / "IMG_2274.HEIC", 1600, 78),
    "09-kerbside": (DL / "Gemini_Generated_Image_eb91710100709397.jpeg", 1600, 82),
    "09-kerbside-zh": (DL / "Gemini_Generated_Image_26c0ff91ed7f3098.jpeg", 1600, 82),
    "10-hamstr": (DL / "IMG_2290.HEIC", 1600, 78),
    "11-proxy-repo": (DL / "Screenshot 2026-12-20 at 23.29.03.png", 1600, 84),
    "12-meetup": (DL / "IMG_2172.PNG", 1200, 84),
    "13-fde-slide": (DL / "IMG_2377.HEIC", 1600, 78),
    "14-chips": (DL / "IMG_2362.HEIC", 1600, 78),
    "15-thai-supper": (DL / "IMG_2401.HEIC", 1600, 78),
    # 17 December — CUHK
    "16-cuhk-us": (DL / "IMG_2527.HEIC", 1600, 78),
    "17-tolo": (DL / "IMG_2552.HEIC", 1600, 78),
    "18-colour": (DL / "IMG_2633.HEIC", 1600, 78),
    "19-pointing": (DL / "IMG_2647.HEIC", 1600, 78),
    "20-hsh": (DL / "IMG_2691.HEIC", 1600, 78),
    "21-anime-us": (DL / "IMG_2692.PNG", 1200, 84),
    # 19 December — AMD AI Developer Day, Shenzhen
    "22-amd-sign": (DL / "IMG_2999.HEIC", 1600, 78),
    "23-amd-hall": (DL / "IMG_3013.HEIC", 1600, 78),
    "24-amd-booth": (DL / "IMG_3077.HEIC", 1600, 78),
    "25-ben2": (DL / "0d56d98e82c19634db8b81d99faec7.JPG", 1600, 80),
    "26-oceanbase": (DL / "IMG_3131.HEIC", 1600, 78),
    "27-banquet": (DL / "IMG_3280.JPG", 1600, 80),

    # The dishes themselves, 19 December, 17:59 – 18:37
    "28-fried-nests": (DL / "IMG_3193.HEIC", 1600, 78),
    "29-prawns": (DL / "IMG_3195.HEIC", 1600, 78),
    "30-steamed-fish": (DL / "IMG_3196.HEIC", 1600, 78),
    "31-abalone": (DL / "IMG_3197.HEIC", 1600, 78),
    "32-pigeon-abalone": (DL / "IMG_3198.HEIC", 1600, 78),
    "33-table-spread": (DL / "IMG_3214.HEIC", 1600, 78),

    "34-selfie": (DL / "Four Friends Smiling Indoors.png", 1600, 82),
    "35-people": (DL / "D922F45E-C63E-4F4C-A8FD-47F258D50FA9.PNG", 1448, 84),
}

VARIANTS = {
    "full": {"max": None, "quality": None},  # per-source values above
    "mid": {"max": 900, "quality": 72},
    "sheet": {"max": 640, "quality": 70},
}


def encode(src: Path, dst: Path, max_side: int, quality: int) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "magick",
            str(src),
            "-auto-orient",
            "-colorspace", "sRGB",
            "-resize", f"{max_side}x{max_side}>",
            "-interlace", "Plane",
            "-quality", str(quality),
            str(dst),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def main() -> None:
    missing = [str(p) for p, _, _ in SOURCES.values() if not p.exists()]
    if missing:
        raise SystemExit("missing originals:\n  " + "\n  ".join(missing))

    for variant, cfg in VARIANTS.items():
        for stem, (src, full_max, full_q) in SOURCES.items():
            max_side = cfg["max"] or full_max
            quality = cfg["quality"] or full_q
            encode(src, OUT / variant / f"{stem}.jpg", max_side, quality)

    for folder in VARIANTS:
        files = list((OUT / folder).glob("*.jpg"))
        size = sum(f.stat().st_size for f in files) / 1e6
        print(f"{folder:6s} {len(files):3d} files  {size:5.1f} MB")


if __name__ == "__main__":
    main()
