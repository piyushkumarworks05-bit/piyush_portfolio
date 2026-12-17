#!/usr/bin/env python3
"""
The first screen: footage/clips/00-hero.mp4 (you walking up to the camera), kept as the original
clip. Only the generator's small sparkle watermark is patched; nothing is upscaled or sharpened.

  python3 tools/make_hero.py

Makes, in public/hero/:
  hero.mp4     the clip, near-lossless (crf 14), sound removed (it plays muted)
  start.webp   first frame, shown while the video loads
  end.webp     last frame (your face); the page holds on it when the video ends
"""
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "footage/clips/00-hero.mp4"
OUT = ROOT / "public/hero"
DELOGO = "delogo=x=571:y=288:w=28:h=28"


def run(*a):
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *a], check=True)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for f in OUT.iterdir():
        f.unlink()
    run("-i", str(SRC), "-vf", DELOGO, "-c:v", "libx264", "-preset", "slow", "-crf", "14",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", str(OUT / "hero.mp4"))
    run("-i", str(SRC), "-vf", DELOGO, "-frames:v", "1", "-c:v", "libwebp", "-lossless", "1", str(OUT / "start.webp"))
    run("-sseof", "-0.1", "-i", str(SRC), "-vf", DELOGO, "-frames:v", "1", "-c:v", "libwebp", "-lossless", "1",
        str(OUT / "end.webp"))
    for f in sorted(OUT.iterdir()):
        print(f"  {f.name}: {f.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
