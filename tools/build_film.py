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
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
CFG = json.loads((ROOT / "film.config.json").read_text())
FOOTAGE = ROOT / "footage"
OUT = ROOT / "public" / "film"


def extract(src: Path, dst: Path, shot: dict) -> int:
    """Cut one shot (optionally a start/end slice of a longer video) into WebP frames.
    "blur" boxes hide unwanted signage/text: [{"box": [x, y, w, h] (0..1), "from": s, "to": s}]
    with times counted from the start of the shot."""
    if dst.exists():
        shutil.rmtree(dst)
    dst.mkdir(parents=True)
    pre = []
    if "start" in shot:
        pre += ["-ss", str(shot["start"])]
    if "end" in shot:
        pre += ["-to", str(shot["end"])]
    # "crop": [top, bottom] fractions to cut off (black letterbox bars); the picture is
    # re-cropped at the same aspect and scaled back up, so the bars vanish
    if shot.get("crop"):
        t, b = shot["crop"]
        k = 1 - t - b
        chain = (f"[0:v]crop=iw*{k}:ih*{k}:iw*{(1 - k) / 2}:ih*{t},"
                 f"scale=trunc(iw/{k}/2)*2:trunc(ih/{k}/2)*2:flags=lanczos,setsar=1[v0]")
    else:
        chain = "[0:v]null[v0]"
    last = "v0"
    for k, b in enumerate(shot.get("blur", [])):
        x, y, w, h = b["box"]
        x, y = max(0.0, x), max(0.0, y)
        w, h = min(w, 1 - x), min(h, 1 - y)
        # soft edges, except where the box meets the frame edge
        sides = [e for e, inner in (("X", x > 0), ("W-X", x + w < 1), ("Y", y > 0), ("H-Y", y + h < 1)) if inner]
        dist = "1" if not sides else sides[0] if len(sides) == 1 else "min(" + ",".join(sides[:2]) + ")"
        for e in sides[2:]:
            dist = f"min({dist},{e})"
        en = f":enable='between(t,{b.get('from', 0)},{b.get('to', 9999)})'"
        chain += (f";[{last}]split[a{k}][b{k}];[b{k}]crop=iw*{w}:ih*{h}:iw*{x}:ih*{y},boxblur=14:3,format=yuva420p,"
                  f"geq=lum='p(X,Y)':cb='cb(X,Y)':cr='cr(X,Y)':a='255*min(1,{dist}/(0.25*min(W,H)))'[c{k}]"
                  f";[a{k}][c{k}]overlay=W*{x}:H*{y}{en}[v{k + 1}]")
        last = f"v{k + 1}"
    if CFG.get("enhance"):
        # AI 2x upscale + sharpen (sharper picture on big and high-density screens)
        chain += f";[{last}]fps={shot.get('fps', CFG['fps'])}[out]"
        tmp = dst / "_png"
        tmp.mkdir()
        subprocess.run(
            ["ffmpeg", "-loglevel", "error", *pre, "-i", str(src), "-filter_complex", chain, "-map", "[out]",
             "-start_number", "0", str(tmp / "%04d.png")],
            check=True,
        )
        files = sorted(tmp.glob("*.png"))
        with ProcessPoolExecutor() as ex:
            list(ex.map(enhance_frame, files, [dst] * len(files), chunksize=8))
        shutil.rmtree(tmp)
        return len(list(dst.glob("*.webp")))
    # never upscale: "width" is the largest width a frame is stored at
    chain += f";[{last}]fps={shot.get('fps', CFG['fps'])},scale='min({CFG['width']},iw)':-2:flags=lanczos[out]"
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", *pre, "-i", str(src), "-filter_complex", chain, "-map", "[out]",
         "-c:v", "libwebp", "-quality", str(CFG["quality"]), "-start_number", "0",
         str(dst / "%04d.webp")],
        check=True,
    )
    return len(list(dst.glob("*.webp")))


_SR = None


def enhance_frame(png: Path, dst: Path):
    """ESPCN 2x super-resolution (needs opencv-contrib-python-headless<5), then an unsharp mask."""
    global _SR
    e = CFG["enhance"]
    if _SR is None:
        _SR = cv2.dnn_superres.DnnSuperResImpl_create()
        _SR.readModel(str(ROOT / e.get("model", "tools/models/ESPCN_x2.pb")))
        _SR.setModel("espcn", 2)
    img = _SR.upsample(cv2.imread(str(png)))
    a = e.get("sharpen", 0.6)
    img = cv2.addWeighted(img, 1 + a, cv2.GaussianBlur(img, (0, 0), 1.2), -a, 0)
    w = min(CFG["width"], img.shape[1])
    if w != img.shape[1]:
        img = cv2.resize(img, (w, round(img.shape[0] * w / img.shape[1] / 2) * 2), interpolation=cv2.INTER_AREA)
    cv2.imwrite(str(dst / (png.stem + ".webp")), img, [cv2.IMWRITE_WEBP_QUALITY, CFG["quality"]])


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


def still(src: Path, dst: Path) -> int:
    """A storyboard still: one WebP frame, kept at its own size (max 1920 wide).
    The site animates it with the shot's "move" (a slow camera push/pan)."""
    if dst.exists():
        shutil.rmtree(dst)
    dst.mkdir(parents=True)
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-i", str(src), "-vf", "scale='min(1920,iw)':-2:flags=lanczos",
         "-c:v", "libwebp", "-quality", str(CFG.get("still_quality", 82)), str(dst / "0000.webp")],
        check=True,
    )
    return 1


def main():
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg is not installed.")
    if OUT.exists():
        shutil.rmtree(OUT)   # start clean so shots from an older shot list don't linger
    OUT.mkdir(parents=True)
    manifest = {"fps": CFG["fps"], "width": CFG["width"], "version": str(int(time.time())), "shots": []}
    tracks = {}
    for shot in CFG["shots"]:
        src = FOOTAGE / (shot.get("image") or shot["file"])
        if not src.exists():
            print(f"  -  {shot['id']}: {src.name} not found, skipped")
            continue
        print(f"  ▸ {shot['id']}: {src.name} {shot.get('start', '')}-{shot.get('end', '')}")
        n = still(src, OUT / shot["id"]) if shot.get("image") else extract(src, OUT / shot["id"], shot)
        entry = {"id": shot["id"], "frames": n}
        if shot.get("move"):
            entry["move"] = shot["move"]
        manifest["shots"].append(entry)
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
