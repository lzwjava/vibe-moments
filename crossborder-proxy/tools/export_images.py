#!/usr/bin/env python3
"""Export image variants for the crossborder-proxy page.

Every image here is a screenshot, so they are kept as PNG — JPEG artefacts
land straight on the small mono text in these UI captures.

Three of them come from the proxy repo's own assets; the fourth is a macOS
screenshot of the repository page, copied in as tools/repo-page.png so the
export never depends on the screenshot folder still existing.
"""
import subprocess
from pathlib import Path

PROXY = Path.home() / "projects" / "mihomo-crossborder-proxy"
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "images"

# stem -> source file
SOURCES = {
    "01-chatgpt-block": PROXY / "assets" / "chatgpt_block.png",
    "02-gpt-ok": PROXY / "assets" / "gpt_ok.png",
    "03-claude-ok": PROXY / "assets" / "claude_ok.png",
    "04-repo": Path(__file__).resolve().parent / "repo-page.png",
}

VARIANTS = {"full": 1600, "mid": 900, "sheet": 640}


def encode(src: Path, dst: Path, max_side: int) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ["sips", "-Z", str(max_side), "-s", "format", "png", str(src), "--out", str(dst)],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def main() -> None:
    missing = [str(p) for p in SOURCES.values() if not p.exists()]
    if missing:
        raise SystemExit("missing originals:\n  " + "\n  ".join(missing))

    for variant, max_side in VARIANTS.items():
        for stem, src in SOURCES.items():
            encode(src, OUT / variant / f"{stem}.png", max_side)

    for folder in VARIANTS:
        files = list((OUT / folder).glob("*.png"))
        size = sum(f.stat().st_size for f in files) / 1e6
        print(f"{folder:6s} {len(files):3d} files  {size:5.1f} MB")


if __name__ == "__main__":
    main()
