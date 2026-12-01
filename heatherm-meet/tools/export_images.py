#!/usr/bin/env python3
"""Export photo variants for the heatherm-meet page.

Originals live outside the repo (iPhone HEIC files in ~/Downloads, two
screenshots from a WeChat temp folder). They are copied in as JPEGs so the
page never depends on those folders existing.

14-measurable-home is a macOS screenshot of measurable.ai, encoded from the
PNG by hand:

    sips -Z 1600 -s format jpeg -s formatOptions 84 shot.png \
        --out assets/images/full/14-measurable-home.jpg
"""
import subprocess
from pathlib import Path

HOME = Path.home()
DL = HOME / "Downloads"
WX = (
    HOME
    / "Library/Containers/com.tencent.xinWeChat/Data/Documents/xwechat_files"
    / "wxid_9161551615012_0282/temp/RWTemp/2026-12"
    / "9e20f478899dc29eb19741386f9343c8"
)

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "images"

# stem -> (source file, max side for the "full" variant, quality)
SOURCES = {
    "01-measurable-building": (DL / "IMG_9755.HEIC", 1600, 82),
    "02-measurable-lounge": (DL / "IMG_9760.HEIC", 1600, 82),
    "03-central-street": (DL / "IMG_9772.HEIC", 1600, 82),
    "04-wall-sign": (DL / "IMG_9783.HEIC", 1600, 82),
    "05-window-bench": (DL / "IMG_9784.HEIC", 1600, 82),
    "06-two-of-us": (DL / "IMG_9801.jpg", 1600, 82),
    "07-lunch-set": (DL / "IMG_9814.HEIC", 1600, 82),
    "08-lunch-table": (DL / "IMG_9818.heic", 1600, 82),
    "09-central-1965": (DL / "IMG_9844.HEIC", 1600, 82),
    "10-central-skyline": (DL / "IMG_9858.HEIC", 1600, 82),
    "11-dinner-hunan": (DL / "IMG_9888.HEIC", 1600, 82),
    "12-then-mural": (WX / "4e451c2182bb807f50fa58709cc0c027.jpg", 900, 90),
    "13-then-mailtime": (WX / "cd2ac3173d73b97e689c4529663f87d5.jpg", 900, 90),
    # 2016, the two of us at MailTime — kept to the two of us only
    "15-then-2016-us": (WX / "216d7f04056f68a373f2e0da8bd6465e.jpg", 1200, 85),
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
            "sips",
            "-Z", str(max_side),
            "-s", "format", "jpeg",
            "-s", "formatOptions", str(quality),
            str(src),
            "--out", str(dst),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def main() -> None:
    missing = [str(p) for p, _, _ in SOURCES.values() if not p.exists()]
    if missing:
        raise SystemExit(f"missing originals:\n  " + "\n  ".join(missing))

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
