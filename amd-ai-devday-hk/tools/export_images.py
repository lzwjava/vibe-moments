#!/usr/bin/env python3
"""Export the site's photo variants from the highest-resolution originals.

The published blog post used downsized copies; these sources are the files the
photos actually came from (iPhone HEICs, original JPG/PNG exports).
"""
import subprocess
from pathlib import Path

DL = Path.home() / "Downloads"
OUT = Path(__file__).resolve().parent.parent / "assets" / "images"

SOURCES = {
    "01-audience": DL / "1795941181940.jpeg",
    "02-venue-construction": DL / "IMG_9315.HEIC",
    "03-email-invite": DL / "IMG_9453.PNG",
    "04-ai-portrait-group": DL / "5E4F52B8-0029-4AB9-8BFA-C8481D4A4391.PNG",
    "05-ai-portrait-booth": DL / "8808AD62-CB93-4AE1-B590-C18BD3DCEEE5.PNG",
    "06-ai-portrait-friend": DL / "E356A2FE-F911-412F-AEF9-1200329524A5.PNG",
    "07-ai-portrait-escalator": DL / "46911723-467A-44A4-886F-9AFE57B697D8.PNG",
    "09-hands-on-workshop": DL / "IMG_9365.HEIC",
    "10-coding-demo": DL / "IMG_9352.HEIC",
    "11-ryzen-gift": DL / "IMG_9349.HEIC",
    "12-partner-booths": DL / "IMG_9320.HEIC",
    "13-rocm-badge": DL / "95_1795956223.JPG",
    "14-rocm-badge-box": DL / "94_1795956220.JPG",
    "15-rocm-badges": DL / "90_1795954971.JPG",
    "16-registration-desk": DL / "88_1795954942.JPG",
    "17-banner": DL / "87_1795954939.JPG",
    "19-science-park-sky": DL / "amd2.jpg",
    "20-science-park-lake": DL / "amd3.jpg",
    "21-physical-ai-lingbot": DL / "amd4.jpg",
    "22-code-and-create": DL / "amd5.jpg",
    "23-micro-world-demo": DL / "amd6.jpg",
    "24-robot-rl-demo": DL / "amd7.jpg",
    "25-moduo-inference-console": DL / "amd8.jpg",
    "26-moduo-hk-scenes": DL / "amd9.jpg",
    "27-amddevs-pc": DL / "amd10.jpg",
    "28-agenda-poster": DL / "amd11.jpg",
    "29-rocm-certification-track": DL / "amd12.jpg",
    "30-me": DL / "me.jpg",
    "31-dragon-hostel-dorm": DL / "doom.jpg",
}

HERO = [
    "01-audience", "09-hands-on-workshop", "23-micro-world-demo",
    "17-banner", "11-ryzen-gift", "20-science-park-lake",
    "04-ai-portrait-group", "16-registration-desk", "22-code-and-create",
    "10-coding-demo", "12-partner-booths", "31-dragon-hostel-dorm",
]

SHEET = [
    "01-audience", "09-hands-on-workshop", "03-email-invite", "11-ryzen-gift",
    "16-registration-desk", "23-micro-world-demo", "10-coding-demo",
    "19-science-park-sky", "28-agenda-poster", "04-ai-portrait-group",
    "20-science-park-lake", "22-code-and-create", "31-dragon-hostel-dorm",
    "26-moduo-hk-scenes", "24-robot-rl-demo",
]

VARIANTS = {
    "full": {"max": 1600, "quality": 80},
    "mid": {"max": 900, "quality": 70},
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
    missing = [s for s, p in SOURCES.items() if not p.exists()]
    if missing:
        raise SystemExit(f"missing originals: {missing}")

    for name in ("full", "mid"):
        cfg = VARIANTS[name]
        for stem, src in SOURCES.items():
            encode(src, OUT / name / f"{stem}.jpg", cfg["max"], cfg["quality"])

    for stem in HERO:
        encode(SOURCES[stem], OUT / "hero" / f"{stem}.jpg", 1000, 68)
    for stem in SHEET:
        encode(SOURCES[stem], OUT / "sheet" / f"{stem}.jpg", 1200, 74)

    for folder in ("full", "mid", "hero", "sheet"):
        files = list((OUT / folder).glob("*.jpg"))
        size = sum(f.stat().st_size for f in files) / 1e6
        print(f"{folder:6s} {len(files):3d} files  {size:5.1f} MB")


if __name__ == "__main__":
    main()
