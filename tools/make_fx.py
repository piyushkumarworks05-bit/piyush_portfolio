#!/usr/bin/env python3
"""
Makes the trailer's action beats out of your own video, with effects:
  footage/chase.mp4     the boulevard walk + police strobes, rain, shake
  footage/lookback.mp4  slow-motion push-in on the side profile, red/blue light

  python3 tools/make_fx.py && python3 tools/build_film.py

Replace any of them with a real clip (same file name) whenever you have one.
"""
import subprocess
import tempfile
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "footage" / "film.mp4"
OUT = ROOT / "footage"
rng = np.random.default_rng(7)


def read(a, b):
    cap = cv2.VideoCapture(str(SRC))
    fps = cap.get(cv2.CAP_PROP_FPS) or 24
    cap.set(cv2.CAP_PROP_POS_FRAMES, int(round(a * fps)))
    out = []
    for _ in range(int(round((b - a) * fps))):
        ok, f = cap.read()
        if not ok:
            break
        out.append(f.astype(np.float32))
    return out, fps


def slow(frames, k):
    """k x slow motion by blending neighbouring frames."""
    out = []
    for i in range(len(frames) - 1):
        for j in range(k):
            t = j / k
            out.append(frames[i] * (1 - t) + frames[i + 1] * t)
    out.append(frames[-1])
    return out


def zoom(f, s, cx=0.5, cy=0.5, rot=0.0, dx=0.0, dy=0.0):
    h, w = f.shape[:2]
    M = cv2.getRotationMatrix2D((cx * w, cy * h), rot, s)
    M[0, 2] += (0.5 - cx) * w + dx
    M[1, 2] += (0.5 - cy) * h + dy
    return cv2.warpAffine(f, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)


def glow(shape, x, y, r, color):
    h, w = shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    g = np.exp(-(((xx - x * w) ** 2 + (yy - y * h) ** 2) / (2 * (r * w) ** 2)))
    return g[..., None] * (np.array(color, np.float32) / 255)[None, None, :]


def strobe(f, i, fps, strength=1.0):
    """Police lights: red and blue washes alternating, with off beats."""
    ph = int(i / fps * 7) % 4
    if ph == 0:
        f = f + glow(f.shape, 0.05, 0.3, 0.55, (40, 40, 255)) * 170 * strength
    elif ph == 1:
        f = f + glow(f.shape, 0.95, 0.3, 0.55, (255, 90, 30)) * 170 * strength
    elif ph == 2:
        f = f + glow(f.shape, 0.1, 0.8, 0.5, (40, 40, 255)) * 110 * strength
        f = f + glow(f.shape, 0.9, 0.8, 0.5, (255, 90, 30)) * 110 * strength
    return f


def rain(f, n=160, length=26):
    h, w = f.shape[:2]
    layer = np.zeros_like(f)
    for _ in range(n):
        x, y = rng.integers(0, w), rng.integers(-length, h)
        cv2.line(layer, (int(x), int(y)), (int(x - 6), int(y + length)), (255, 230, 240), 1, cv2.LINE_AA)
    return f + cv2.GaussianBlur(layer, (3, 3), 0) * 0.35


def mblur(f, n, angle=0.0):
    if n < 2:
        return f
    k = np.zeros((n, n), np.float32)
    k[n // 2, :] = 1
    k = cv2.warpAffine(k, cv2.getRotationMatrix2D((n / 2, n / 2), angle, 1), (n, n))
    return cv2.filter2D(f, -1, k / max(k.sum(), 1e-6))


class Smoke:
    def __init__(self, shape, n=26):
        self.h, self.w = shape[:2]
        self.p = [[rng.uniform(0.1, 0.9) * self.w, self.h * rng.uniform(0.82, 1.05), rng.uniform(14, 34), rng.uniform(-2.5, -0.5)] for _ in range(n)]

    def step(self, f, tint=(220, 180, 255)):
        layer = np.zeros(f.shape[:2], np.float32)
        for q in self.p:
            q[0] += q[3] * 2.2 + rng.normal(0, 0.8)
            q[1] -= 1.6
            q[2] *= 1.035
            cv2.circle(layer, (int(q[0]), int(q[1])), int(q[2]), 1.0, -1)
        layer = cv2.GaussianBlur(layer, (0, 0), 14) * 0.45
        a = np.clip(layer, 0, 0.85)[..., None]
        return f * (1 - a) + np.array(tint, np.float32) * a


def grade(f, lift=(18, 0, 24)):
    f = (f - 128) * 1.12 + 128 + np.array(lift, np.float32)
    return np.clip(f, 0, 255)


def write(name, frames, fps):
    with tempfile.TemporaryDirectory() as d:
        for i, f in enumerate(frames):
            cv2.imwrite(f"{d}/{i:04d}.png", np.clip(f, 0, 255).astype(np.uint8))
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-framerate", str(fps), "-i", f"{d}/%04d.png",
                        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "16", str(OUT / name)], check=True)
    print(f"  ▸ {name}: {len(frames)} frames")


def chase():
    # the frontal walk: he keeps walking while the police lights close in behind him
    fr, fps = read(1.958, 3.0)
    fr = slow(fr, 2)
    out = []
    for i, f in enumerate(fr):
        t = i / len(fr)
        sh = rng.normal(0, 1.6, 2)
        # framed right of the blurred shop sign
        f = zoom(f, 1.5 + 0.12 * t, 0.66, 0.5, rot=rng.normal(0, 0.4), dx=sh[0], dy=sh[1])
        f = strobe(f * 0.78, i, fps, 1.1)
        f = rain(f)
        out.append(grade(f, (10, 0, 10)))
    write("chase.mp4", out, fps)


def lookback():
    fr, fps = read(3.0, 3.75)
    fr = slow(fr, 3)
    out = []
    for i, f in enumerate(fr):
        t = i / len(fr)
        f = zoom(f, 1.45 + 0.35 * t, 0.5, 0.3)
        f = strobe(f * 0.75, i, fps / 2, 0.8)
        out.append(grade(f))
    write("lookback.mp4", out, fps)


def drift():
    # the car at the kerb (walk-to-car shot), swung like a drift camera
    fr, fps = read(7.2, 8.04)
    fr = slow(fr, 2)[::-1]  # reversed: the camera rushes in toward the car
    sm = Smoke(fr[0].shape)
    out = []
    for i, f in enumerate(fr):
        t = i / len(fr)
        swing = 14 * np.sin(t * np.pi * 1.2)            # whip around
        speed = 3 + int(7 * abs(np.cos(t * np.pi * 1.2)))
        f = zoom(f, 1.4, 0.5, 0.76, rot=swing, dx=-30 * np.sin(t * np.pi))
        f = mblur(f, speed, angle=swing)
        f = f + glow(f.shape, 0.5, 1.0, 0.45, (200, 60, 255)) * 70   # pink underglow on the tarmac
        f = sm.step(f)
        out.append(grade(f))
    write("drift.mp4", out, fps)


if __name__ == "__main__":
    chase()
    lookback()
    # drift() is kept for experiments: the parked-car footage doesn't sell a drift, so the
    # site shows the animated drift card until a real footage/drift.mp4 exists
