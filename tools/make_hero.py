#!/usr/bin/env python3
"""
The first screen: footage/clips/00-hero.mp4 (you walking up to the camera) as a real,
autoplaying video, made as sharp as possible.

  python3 tools/make_hero.py

Makes, in public/hero/:
  hero-wide.mp4   1280x720 for laptops (every frame AI-upscaled 2x, sharpened)
  hero-tall.mp4   810x1440 for phones (the centre 9:16 strip, upscaled 4x)
  end-wide.webp / end-tall.webp   the last frame (the face) via the slower, sharper EDSR model;
                  the page holds on it when the video ends
  start-wide.webp / start-tall.webp  first frame, shown while the video loads
Needs ffmpeg and `pip install "opencv-contrib-python-headless<5"`.
"""
import subprocess, shutil, tempfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import cv2

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "footage/clips/00-hero.mp4"
OUT = ROOT / "public/hero"
MODELS = ROOT / "tools/models"
FOCUS_X = 0.49  # where you are, left-right, for the phone crop
_sr = {}


def model(name):
    if name not in _sr:
        m = cv2.dnn_superres.DnnSuperResImpl_create()
        m.readModel(str(MODELS / f"{name.upper()}_x2.pb"))
        m.setModel(name, 2)
        _sr[name] = m
    return _sr[name]


def sharpen(x, a=0.6, r=1.1):
    return cv2.addWeighted(x, 1 + a, cv2.GaussianBlur(x, (0, 0), r), -a, 0)


def tall_crop(img):
    h, w = img.shape[:2]
    cw = round(h * 9 / 16)
    x = int(min(max(FOCUS_X * w - cw / 2, 0), w - cw))
    return img[:, x:x + cw]


def wide(img, m="espcn"):
    return sharpen(model(m).upsample(img))


def tall(img, m="espcn"):
    up = model(m).upsample(tall_crop(img))
    up = model("espcn").upsample(up)
    return sharpen(cv2.resize(up, (810, 1440), interpolation=cv2.INTER_AREA), 0.5, 1.4)


def one(args):
    png, dw, dt = args
    img = cv2.imread(str(png))
    cv2.imwrite(str(dw / png.name), wide(img))
    cv2.imwrite(str(dt / png.name), tall(img))


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    tmp = Path(tempfile.mkdtemp())
    raw, dw, dt = tmp / "raw", tmp / "w", tmp / "t"
    for d in (raw, dw, dt):
        d.mkdir()
    # soften the generator's sparkle watermark (bottom right), then one PNG per frame
    wm = "[0:v]delogo=x=564:y=284:w=32:h=32[v]"  # the sparkle sits at about (580, 300) of 640x360
    subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(SRC), "-filter_complex", wm, "-map", "[v]",
                    str(raw / "%04d.png")], check=True)
    frames = sorted(raw.glob("*.png"))
    with ProcessPoolExecutor() as ex:
        list(ex.map(one, [(f, dw, dt) for f in frames], chunksize=4))
    for name, d in (("wide", dw), ("tall", dt)):
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-framerate", "24", "-i", str(d / "%04d.png"),
                        "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p",
                        "-movflags", "+faststart", "-an", str(OUT / f"hero-{name}.mp4")], check=True)
        cv2.imwrite(str(OUT / f"start-{name}.webp"), cv2.imread(str(sorted(d.glob("*.png"))[0])),
                    [cv2.IMWRITE_WEBP_QUALITY, 80])
    # the held last frame: the slow, sharper EDSR model
    last = cv2.imread(str(frames[-1]))
    cv2.imwrite(str(OUT / "end-wide.webp"), sharpen(model("edsr").upsample(last), 0.5, 1.0), [cv2.IMWRITE_WEBP_QUALITY, 90])
    cv2.imwrite(str(OUT / "end-tall.webp"), tall(last, "edsr"), [cv2.IMWRITE_WEBP_QUALITY, 90])
    shutil.rmtree(tmp)
    for f in sorted(OUT.iterdir()):
        print(f"  {f.name}: {f.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
