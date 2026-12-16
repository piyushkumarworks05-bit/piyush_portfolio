#!/usr/bin/env python3
"""
Hide a logo or sign on a WALL behind a moving person, without blurring the person.

Works when the camera is (nearly) still: the median of all frames inside the box is the
empty wall; anything that differs from it (the person walking past) is kept sharp, and
the wall itself is replaced by a heavily blurred copy.

  python3 tools/clean_plate.py IN.mp4 OUT.mp4 --box 0.34,0,0.66,0.3 --from 2.0 --to 4.5
"""
import argparse
import subprocess
import tempfile
from pathlib import Path

import cv2
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("src")
ap.add_argument("dst")
ap.add_argument("--box", required=True, help="x,y,w,h as fractions of the frame")
ap.add_argument("--from", dest="t0", type=float, default=0)
ap.add_argument("--to", dest="t1", type=float, default=1e9)
a = ap.parse_args()

cap = cv2.VideoCapture(a.src)
fps = cap.get(cv2.CAP_PROP_FPS) or 24
frames = []
while True:
    ok, f = cap.read()
    if not ok:
        break
    frames.append(f)
h, w = frames[0].shape[:2]
bx, by, bw, bh = [float(v) for v in a.box.split(",")]
x0, y0 = int(bx * w), int(by * h)
x1, y1 = min(w, int((bx + bw) * w)), min(h, int((by + bh) * h))
idx = [i for i in range(len(frames)) if a.t0 <= i / fps < a.t1]

region = np.stack([frames[i][y0:y1, x0:x1] for i in idx]).astype(np.float32)
plate = np.median(region, axis=0)
blurred = cv2.GaussianBlur(plate, (0, 0), 22)

# soft edges where the box meets the rest of the picture
rh, rw = y1 - y0, x1 - x0
yy, xx = np.mgrid[0:rh, 0:rw].astype(np.float32)
f = 0.12 * min(rh, rw)
edge = np.ones((rh, rw), np.float32)
if x0 > 0:
    edge = np.minimum(edge, xx / f)
if x1 < w:
    edge = np.minimum(edge, (rw - 1 - xx) / f)
if y0 > 0:
    edge = np.minimum(edge, yy / f)
if y1 < h:
    edge = np.minimum(edge, (rh - 1 - yy) / f)
edge = np.clip(edge, 0, 1)

for k, i in enumerate(idx):
    cur = region[k]
    diff = np.abs(cur - plate).max(axis=2)
    person = (diff > 28).astype(np.uint8)
    person = cv2.morphologyEx(person, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    person = cv2.dilate(person, np.ones((9, 9), np.uint8))
    keep = cv2.GaussianBlur(person.astype(np.float32), (0, 0), 4)
    m = (edge * (1 - np.clip(keep, 0, 1)))[..., None]
    frames[i][y0:y1, x0:x1] = np.clip(cur * (1 - m) + blurred * m, 0, 255).astype(np.uint8)

with tempfile.TemporaryDirectory() as d:
    for i, fr in enumerate(frames):
        cv2.imwrite(f"{d}/{i:04d}.png", fr)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-framerate", str(fps), "-i", f"{d}/%04d.png",
                    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "14", a.dst], check=True)
print(f"cleaned {len(idx)} frames -> {a.dst}")
