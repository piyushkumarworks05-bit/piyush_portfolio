#!/usr/bin/env python3
"""
Turns the Google Flow clips in /footage into the scroll-film the website plays.

  python3 tools/build_film.py

For every shot listed in film.config.json it:
  1. cuts the clip into WebP frames   -> public/film/<shot>/0000.webp ...
  2. finds the blank WHITE billboard/screen(s) in every frame and records
     their four corners, so the site can paint text exactly onto them
                                      -> public/film/tracks.json
  3. writes the shot list             -> public/film/manifest.json

Needs: ffmpeg, Python 3, `pip install opencv-python-headless numpy`.
Missing clips are skipped (the site plays whatever shots exist).
"""
import json
import time
import shutil
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
CFG = json.loads((ROOT / "film.config.json").read_text())
FOOTAGE = ROOT / "footage"
OUT = ROOT / "public" / "film"


def extract(src: Path, dst: Path) -> int:
    if dst.exists():
        shutil.rmtree(dst)
    dst.mkdir(parents=True)
    vf = f"fps={CFG['fps']},scale={CFG['width']}:-2:flags=lanczos"
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-i", str(src), "-vf", vf,
         "-c:v", "libwebp", "-quality", str(CFG["quality"]), "-start_number", "0",
         str(dst / "%04d.webp")],
        check=True,
    )
    return len(list(dst.glob("*.webp")))


# ------------------------------------------------------------ surface tracking
def order(pts):
    """Return corners as top-left, top-right, bottom-right, bottom-left."""
    pts = np.array(pts, dtype=np.float32).reshape(-1, 2)
    s, d = pts.sum(1), np.diff(pts, axis=1).ravel()
    return np.array([pts[np.argmin(s)], pts[np.argmin(d)], pts[np.argmax(s)], pts[np.argmax(d)]])


def quad_of(contour):
    hull = cv2.convexHull(contour)
    peri = cv2.arcLength(hull, True)
    for eps in (0.01, 0.02, 0.03, 0.05, 0.08):
        ap = cv2.approxPolyDP(hull, eps * peri, True)
        if len(ap) == 4:
            return order(ap)
    return order(cv2.boxPoints(cv2.minAreaRect(hull)))


def detect(img, n):
    """Find the n largest blank white / glowing quads in a frame."""
    h, w = img.shape[:2]
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    v = hsv[..., 2].astype(np.float32)
    bright = ((v > 232) & (hsv[..., 1] < 35)).astype(np.uint8) * 255
    # 1) seeds: blank screens are brighter AND flatter than sky or clouds
    flat = cv2.blur(np.abs(v - cv2.blur(v, (9, 9))), (9, 9)) < 4
    seeds = cv2.erode(bright & (flat.astype(np.uint8) * 255), np.ones((3, 3), np.uint8))
    cs, _ = cv2.findContours(seeds, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    found = []
    for c in cs:
        if cv2.contourArea(c) < 0.003 * w * h:
            continue
        # 2) grow the seed back out to the panel's true edge using brightness only
        region = np.zeros_like(bright)
        cv2.drawContours(region, [c], -1, 255, -1)
        region = cv2.dilate(region, np.ones((13, 13), np.uint8)) & bright
        region = cv2.morphologyEx(region, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
        rc, _ = cv2.findContours(region, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        if not rc:
            continue
        c2 = max(rc, key=cv2.contourArea)
        a = cv2.contourArea(c2)
        if a < 0.004 * w * h:
            continue
        q = quad_of(c2)
        qa = cv2.contourArea(q.astype(np.float32))
        if not 0.85 < a / max(qa, 1) < 1.15:   # must actually be a clean 4-cornered panel
            continue
        found.append((a, q / [w, h]))
    found.sort(key=lambda t: -t[0])
    return [q for _, q in found[:n]]


def track(frame_dir: Path, names):
    n = len(names)
    files = sorted(frame_dir.glob("*.webp"))
    raw = []
    for f in files:
        img = cv2.imread(str(f))
        img = cv2.resize(img, (800, int(800 * img.shape[0] / img.shape[1])))
        raw.append(detect(img, n))

    # assign detections to surfaces: first frame with all n -> left-to-right order,
    # then follow each surface by nearest centre
    seq = {k: [None] * len(files) for k in names}
    prev = None
    for i, qs in enumerate(raw):
        if prev is None:
            if len(qs) < n:
                continue
            qs = sorted(qs, key=lambda q: q[:, 0].mean())
            prev = {k: q for k, q in zip(names, qs)}
            for k in names:
                seq[k][i] = prev[k]
            continue
        free = list(qs)
        for k in names:
            if not free:
                break
            c0 = prev[k].mean(0)
            j = int(np.argmin([np.linalg.norm(q.mean(0) - c0) for q in free]))
            q = free[j]
            area0 = cv2.contourArea(prev[k].astype(np.float32))
            area1 = cv2.contourArea(q.astype(np.float32))
            if np.linalg.norm(q.mean(0) - c0) < 0.15 and 0.6 < area1 / max(area0, 1e-6) < 1.6:
                seq[k][i] = q
                prev[k] = q
                free.pop(j)

    out = {}
    for k in names:
        out[k] = smooth(fill_gaps(seq[k]))
        hits = sum(q is not None for q in seq[k])
        print(f"      {k}: found in {hits}/{len(files)} frames")
    return out


def fill_gaps(s):
    idx = [i for i, q in enumerate(s) if q is not None]
    if not idx:
        return s
    res = list(s)
    for i in range(len(s)):
        if res[i] is not None:
            continue
        before = [j for j in idx if j < i]
        after = [j for j in idx if j > i]
        if before and after:
            a, b = before[-1], after[0]
            t = (i - a) / (b - a)
            res[i] = s[a] * (1 - t) + s[b] * t
        else:
            res[i] = s[before[-1] if before else after[0]]
    return res


def smooth(s, r=2):
    if not s or s[0] is None:
        return [None if q is None else q.round(5).ravel().tolist() for q in s]
    arr = np.stack(s)
    out = np.empty_like(arr)
    for i in range(len(arr)):
        out[i] = arr[max(0, i - r): i + r + 1].mean(0)
    return [q.round(5).ravel().tolist() for q in out]


def main():
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg is not installed.")
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = {"fps": CFG["fps"], "width": CFG["width"], "version": str(int(time.time())), "shots": []}
    tracks = {}
    for shot in CFG["shots"]:
        src = FOOTAGE / shot["file"]
        if not src.exists():
            print(f"  -  {shot['id']}: {src.name} not found, skipped")
            continue
        print(f"  ▸ {shot['id']}: {src.name}")
        n = extract(src, OUT / shot["id"])
        manifest["shots"].append({"id": shot["id"], "frames": n})
        print(f"      {n} frames")
        if shot.get("surfaces"):
            tracks[shot["id"]] = track(OUT / shot["id"], shot["surfaces"])
    first = next(iter(sorted((OUT / s["id"]).glob("*.webp")) for s in manifest["shots"]), None)
    if first:
        h, w = cv2.imread(str(first[0])).shape[:2]
        manifest["height"] = h
        manifest["width"] = w
    (OUT / "manifest.json").write_text(json.dumps(manifest, indent=1))
    (OUT / "tracks.json").write_text(json.dumps(tracks))
    print(f"Done: {len(manifest['shots'])} shots -> public/film/")


if __name__ == "__main__":
    main()
