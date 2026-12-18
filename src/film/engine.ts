/* Scroll-scrubbed film engine.
   The page scroll position picks a frame of the film; the frame is drawn on a canvas and
   every overlay element (marked with data-ov) is faded in/out for its scroll range. Overlays
   with data-surf are pinned onto a tracked billboard/screen in the footage with a
   perspective transform, so the text looks printed onto the surface. */

export type Manifest = { fps: number; width: number; height: number; version?: string; shots: { id: string; frames: number; move?: number[] }[] };
export type Quad = number[]; // x0,y0 (TL) x1,y1 (TR) x2,y2 (BR) x3,y3 (BL), normalised 0..1
export type Tracks = Record<string, Record<string, (Quad | null)[]>>;
export type Seg = { id: string; frames: number; start: number; end: number; vh: number; move?: number[] };

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const pad = (i: number) => String(i).padStart(4, "0");

export async function loadFilm(): Promise<{ manifest: Manifest; tracks: Tracks } | null> {
  try {
    const m = await fetch("/film/manifest.json", { cache: "no-cache" });
    if (!m.ok || !(m.headers.get("content-type") || "").includes("json")) return null;
    const manifest = (await m.json()) as Manifest;
    if (!manifest.shots?.length) return null;
    const t = await fetch("/film/tracks.json", { cache: "no-cache" });
    const tracks = t.ok ? ((await t.json()) as Tracks) : {};
    return { manifest, tracks };
  } catch {
    return null;
  }
}

/* square (0,0)-(1,0)-(1,1)-(0,1) -> quad, as a CSS matrix3d for a w x h element */
function quadMatrix(w: number, h: number, q: number[]) {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  let a, b, c, d, e, f, g, hh;
  const den = dx1 * dy2 - dx2 * dy1;
  if (Math.abs(dx3) < 1e-9 && Math.abs(dy3) < 1e-9) {
    a = x1 - x0; b = x2 - x1; c = x0; d = y1 - y0; e = y2 - y1; f = y0; g = 0; hh = 0;
  } else {
    g = (dx3 * dy2 - dx2 * dy3) / den;
    hh = (dx1 * dy3 - dx3 * dy1) / den;
    a = x1 - x0 + g * x1; b = x3 - x0 + hh * x3; c = x0;
    d = y1 - y0 + g * y1; e = y3 - y0 + hh * y3; f = y0;
  }
  return `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${hh / h},0,0,1,0,${c},${f},0,1)`;
}

type Ov = {
  el: HTMLElement;
  shot: string;
  a: number;
  b: number;
  surf?: string;
  w: number;
  h: number;
  hold: boolean;
  shown: boolean;
};

export function startFilm(opts: {
  canvas: HTMLCanvasElement;
  root: HTMLElement;
  spacer: HTMLElement;
  manifest: Manifest;
  tracks: Tracks;
  /* the running order: footage shots and full-screen "cards" (a card id with no frames draws black;
     its graphics are overlays). A card whose id later gets footage simply plays that footage. */
  timeline: { id: string; vh: number }[];
  reduced: boolean;
  /* true when a smooth-scroll library (Lenis) already smooths the page scroll:
     the film then follows the scroll position exactly, with no extra lag */
  direct?: boolean;
  scrollTo?: (y: number) => void;
  onProgress: (p: { loaded: number; ready: boolean }) => void;
  onPosition: (p: { shot: string; t: number; total: number; pos: number }) => void;
}) {
  const { canvas, root, spacer, manifest, tracks, timeline, reduced } = opts;
  const ctx = canvas.getContext("2d", { alpha: false })!;
  const v = manifest.version ? `?v=${manifest.version}` : "";
  const url = (shot: string, i: number) => `/film/${shot}/${pad(i)}.webp${v}`;

  // ---- timeline
  const segs: Seg[] = [];
  let acc = 0;
  for (const s of timeline) {
    const m = manifest.shots.find((x) => x.id === s.id);
    segs.push({ id: s.id, frames: m?.frames ?? 0, move: m?.move, start: acc, end: acc + s.vh, vh: s.vh });
    acc += s.vh;
  }
  const TOTAL = acc;
  spacer.style.height = `calc(${TOTAL}vh + 100vh)`;
  const segAt = (pos: number) => segs.find((s) => pos >= s.start && pos < s.end) ?? segs[segs.length - 1];

  // ---- overlays
  const ovs: Ov[] = [...root.querySelectorAll<HTMLElement>("[data-ov]")].map((el) => ({
    el,
    shot: el.dataset.shot!,
    a: parseFloat(el.dataset.a ?? "0"),
    b: parseFloat(el.dataset.b ?? "1"),
    surf: el.dataset.surf,
    w: el.offsetWidth || 1200,
    h: el.offsetHeight || 675,
    hold: el.dataset.hold !== undefined,
    shown: false,
  }));

  // ---- frame cache: bytes stay in the HTTP cache, a window of decoded bitmaps stays in memory
  const bmp = new Map<string, ImageBitmap>();
  const pending = new Set<string>();
  const MAX = 90;
  let order: string[] = [];
  const key = (s: string, i: number) => `${s}|${i}`;

  function decode(shot: string, i: number) {
    const k = key(shot, i);
    if (bmp.has(k) || pending.has(k) || pending.size > 10) return;
    pending.add(k);
    fetch(url(shot, i), { cache: "force-cache" })
      .then((r) => (r.ok ? r.blob() : Promise.reject()))
      .then((b) => createImageBitmap(b))
      .then((bm) => {
        pending.delete(k);
        bmp.set(k, bm);
        dirty = true;
        if (bmp.size > MAX) {
          const keep = new Set(order);
          for (const [kk, b] of bmp) {
            if (bmp.size <= MAX) break;
            if (!keep.has(kk)) {
              b.close();
              bmp.delete(kk);
            }
          }
        }
      })
      .catch(() => pending.delete(k));
  }

  // progressive download: coarse -> fine, so the whole film can be scrubbed early
  let stopped = false;
  async function queue(list: [string, number][], conc: number, onEach?: (d: number) => void) {
    let i = 0, done = 0;
    await Promise.all(
      Array.from({ length: conc }, async () => {
        while (i < list.length && !stopped) {
          const [s, f] = list[i++];
          await fetch(url(s, f), { cache: "force-cache" }).then((r) => r.arrayBuffer()).catch(() => null);
          onEach?.(++done / list.length);
        }
      })
    );
  }
  const every = (step: number, off = 0) => {
    const out: [string, number][] = [];
    for (const s of manifest.shots) for (let f = off; f < s.frames; f += step) out.push([s.id, f]);
    return out;
  };
  (async () => {
    const first: [string, number][] = [];
    const s0 = manifest.shots.find((m) => m.id === segs.find((g) => g.frames)?.id) ?? manifest.shots[0];
    for (let f = 0; f < s0.frames; f += 1) first.push([s0.id, f]);
    await queue(first.concat(every(8)), 8, (p) => opts.onProgress({ loaded: p, ready: false }));
    opts.onProgress({ loaded: 1, ready: true });
    await queue(every(4, 4), 4);
    await queue(every(2, 2), 3);
    await queue(every(2, 1), 3);
  })();

  // give every surface panel the same proportions as the real billboard, so text isn't stretched
  function fitPanels() {
  for (const o of ovs) {
    if (!o.surf) continue;
    o.el.style.height = "";
    const arr = tracks[o.shot]?.[o.surf]?.filter(Boolean) as Quad[] | undefined;
    if (!arr?.length) continue;
    const q = arr[Math.floor(arr.length / 2)];
    const W = manifest.width, H = manifest.height;
    const top = Math.hypot((q[2] - q[0]) * W, (q[3] - q[1]) * H) + Math.hypot((q[4] - q[6]) * W, (q[5] - q[7]) * H);
    const side = Math.hypot((q[6] - q[0]) * W, (q[7] - q[1]) * H) + Math.hypot((q[4] - q[2]) * W, (q[5] - q[3]) * H);
    const aspect = clamp(top / Math.max(side, 1), 0.8, 6);
    o.el.style.height = `${Math.round(o.el.offsetWidth / aspect)}px`;
    o.h = o.el.offsetHeight;
  }
  }

  // Restore edge contrast at source resolution, before the full-screen scale.
  // Reuse one surface across frames and camera moves, outside the bitmap cache.
  const detail = document.createElement("canvas");
  const detailCtx = detail.getContext("2d", { willReadFrequently: true });
  let luma = new Uint8Array(0);
  let detailKey = "";
  function clearFrame(img: ImageBitmap, frameKey: string) {
    const { width: w, height: h } = img;
    if (!detailCtx || w * h > 1280 * 720) return img;
    if (detailKey === frameKey) return detail;
    if (detail.width !== w || detail.height !== h || !luma.length) {
      detail.width = w;
      detail.height = h;
      luma = new Uint8Array(w * h);
    }
    detailCtx.drawImage(img, 0, 0);
    const pixels = detailCtx.getImageData(0, 0, w, h);
    const rgb = pixels.data;
    for (let i = 0; i < luma.length; i++) {
      const j = i * 4;
      luma[i] = (54 * rgb[j] + 183 * rgb[j + 1] + 19 * rgb[j + 2]) >> 8;
    }
    // Ignore low-level compression noise and limit halos on strong edges.
    // Apply the same luminance correction to all channels to preserve hue.
    for (let y = 1; y < h - 1; y++) {
      for (let i = y * w + 1; i < (y + 1) * w - 1; i++) {
        const edge = luma[i] - (luma[i-1] + luma[i+1] + luma[i-w] + luma[i+w]) / 4;
        if (Math.abs(edge) < 3) continue;
        const j = i * 4;
        const delta = clamp(Math.round(edge * 0.85),
          -Math.min(12, rgb[j], rgb[j+1], rgb[j+2]),
          255 - Math.max(243, rgb[j], rgb[j+1], rgb[j+2]));
        rgb[j] += delta;
        rgb[j+1] += delta;
        rgb[j+2] += delta;
      }
    }
    detailCtx.putImageData(pixels, 0, 0);
    detailKey = frameKey;
    return detail;
  }

  // ---- geometry
  let SW = 0, SH = 0, DPR = 1;
  let rect = { x: 0, y: 0, w: 0, h: 0 };
  let focus = 0.5;
  let zoom = 1; // 1 = fill the screen; < 1 = pulled back so a whole billboard fits (phones)
  // tall (portrait) footage on a wide screen: show it as a column on the right, text on the left
  const tall = manifest.height > manifest.width;
  let split = false;
  const blurCv = document.createElement("canvas");
  blurCv.width = 18;
  blurCv.height = 32;
  const blurCtx = blurCv.getContext("2d")!;
  function resize() {
    SW = innerWidth;
    SH = innerHeight;
    DPR = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(SW * DPR);
    canvas.height = Math.round(SH * DPR);
    canvas.style.width = SW + "px";
    canvas.style.height = SH + "px";
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    root.classList.toggle("portrait", SW / SH < 0.9);
    split = tall && SW / SH >= 0.9;
    root.classList.toggle("split", split);
    for (const o of ovs) {
      o.w = o.el.offsetWidth || o.w;
      o.h = o.el.offsetHeight || o.h;
    }
    fitPanels();
    dirty = true;
  }
  const cover = () => Math.max(SW / manifest.width, SH / manifest.height);
  let push = 1; // slow push-in over each shot, trailer style
  let cam: number[] | null = null; // still shots: [zoom, focusX, focusY] of the camera move
  function layout() {
    if (cam && !split) {
      const s = cover() * cam[0];
      const w = manifest.width * s, h = manifest.height * s;
      rect = {
        x: w >= SW ? clamp(SW / 2 - cam[1] * w, SW - w, 0) : (SW - w) / 2,
        y: h >= SH ? clamp(SH / 2 - cam[2] * h, SH - h, 0) : (SH - h) / 2,
        w,
        h,
      };
      return;
    }
    if (split) {
      const h = SH * push, w = (SH * manifest.width) / manifest.height;
      const x = Math.max(SW * 0.42, Math.min(SW - w - SW * 0.04, SW * 0.7 - w / 2));
      if (rect.x !== x || rect.w !== w) root.style.setProperty("--col", `${Math.round(x)}px`);
      rect = { x: x - (w * push - w) / 2, y: (SH - h) / 2, w: w * push, h };
      return;
    }
    const s = cover() * zoom * push;
    const w = manifest.width * s, h = manifest.height * s;
    const x = w >= SW ? clamp(SW / 2 - focus * w, SW - w, 0) : (SW - w) / 2;
    rect = { x, y: (SH - h) / 2, w, h };
  }

  function quadAt(shot: string, surf: string, f: number): number[] | null {
    const arr = tracks[shot]?.[surf];
    if (!arr?.length) return null;
    const i0 = clamp(Math.floor(f), 0, arr.length - 1), i1 = Math.min(arr.length - 1, i0 + 1);
    const A = arr[i0], B = arr[i1] ?? A;
    if (!A) return null;
    const t = f - i0;
    return A.map((x, k) => x + ((B?.[k] ?? x) - x) * t);
  }

  // ---- loop
  let pos = scrollY / innerHeight * 100;
  let dirty = true;
  let raf = 0;
  let lastFrame = "";

  function tick() {
    const target = (scrollY / innerHeight) * 100;
    const d = target - pos;
    pos = reduced || opts.direct || Math.abs(d) < 0.01 ? target : pos + d * 0.2;
    const seg = segAt(pos);
    const t = clamp((pos - seg.start) / seg.vh, 0, 1);
    const np = reduced ? 1 : 1 + 0.07 * t;
    if (Math.abs(np - push) > 0.0004) dirty = true;
    push = np;
    if (seg.move) {
      // ease the camera move so each still feels like a dolly shot, not a slideshow
      const m = seg.move, e = reduced ? 0.5 : t * t * (3 - 2 * t) * 0.85 + t * 0.15;
      const c = [m[0] + (m[3] - m[0]) * e, m[1] + (m[4] - m[1]) * e, m[2] + (m[5] - m[2]) * e];
      if (!cam || c.some((x, i) => Math.abs(x - cam![i]) > 0.0002)) dirty = true;
      cam = c;
    } else cam = null;
    const f = t * (seg.frames - 1);

    // which decoded frames are wanted soon (around the position, ahead of the motion)
    const dir = d >= 0 ? 1 : -1;
    order = seg.frames ? [key(seg.id, Math.round(f))] : [];
    for (let k = -6; k <= 32; k++) {
      const p = pos + dir * k * 1.5;
      const sg = segAt(clamp(p, 0, TOTAL - 0.001));
      if (!sg.frames) continue;
      const ff = Math.round(clamp((p - sg.start) / sg.vh, 0, 1) * (sg.frames - 1));
      order.push(key(sg.id, ff));
    }
    for (const k of order) {
      const [s, i] = k.split("|");
      decode(s, +i);
    }

    // portrait phones: pan the wide frame toward the surface being read
    let fx = 0.5;
    let zt = 1;
    if (SW / SH < 0.9) {
      const act = ovs.filter((o) => o.surf && o.shot === seg.id && t >= o.a - 0.05 && t <= (o.hold ? 1 : o.b + 0.05));
      const qs = act.map((o) => quadAt(seg.id, o.surf!, f)).filter(Boolean) as number[][];
      if (qs.length) {
        const xs = qs.flatMap((q) => [q[0], q[2], q[4], q[6]]);
        const lo = Math.min(...xs), hi = Math.max(...xs);
        fx = (lo + hi) / 2;
        // pull back until the whole surface fits 94% of the screen width (never past full width)
        const needW = (SW * 0.94) / (Math.max(0.05, hi - lo) * manifest.width);
        const fitW = SW / manifest.width;
        zt = clamp(Math.max(needW, fitW) / cover(), 0, 1);
      }
    }
    const k = reduced ? 1 : 0.08;
    const nf = focus + (fx - focus) * k, nz = zoom + (zt - zoom) * k;
    if (Math.abs(nf - focus) > 0.0005 || Math.abs(nz - zoom) > 0.0005) dirty = true;
    focus = nf;
    zoom = nz;
    layout();

    // One frame per scroll position avoids double edges on moving subjects.
    const want = Math.round(f);
    let shown = -1;
    for (let dd = 0; dd < seg.frames; dd++) {
      if (bmp.has(key(seg.id, want - dd))) { shown = want - dd; break; }
      if (bmp.has(key(seg.id, want + dd))) { shown = want + dd; break; }
    }
    const fk = key(seg.id, shown);
    if (!seg.frames && lastFrame !== "card") {
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      lastFrame = "card";
    }
    if (shown >= 0 && (fk !== lastFrame || dirty)) {
      const img = bmp.get(key(seg.id, shown))!;
      if (split) {
        // soft, dark, blurred copy of the frame fills the screen behind the video column
        blurCtx.drawImage(img, 0, 0, blurCv.width, blurCv.height);
        const cs = Math.max(SW / manifest.width, SH / manifest.height);
        const bw = manifest.width * cs, bh = manifest.height * cs;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(blurCv, ((SW - bw) / 2) * DPR, ((SH - bh) / 2) * DPR, bw * DPR, bh * DPR);
        ctx.fillStyle = "rgba(6,2,14,0.62)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else if (rect.w < SW || rect.h < SH) {
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      const R = [rect.x * DPR, rect.y * DPR, rect.w * DPR, rect.h * DPR] as const;
      ctx.drawImage(clearFrame(img, fk), ...R);
      if (split) {
        // feather the column's edges into the backdrop
        for (const [x0, x1] of [[rect.x, rect.x + 70], [rect.x + rect.w, rect.x + rect.w - 70]]) {
          const g = ctx.createLinearGradient(x0 * DPR, 0, x1 * DPR, 0);
          g.addColorStop(0, "rgba(6,2,14,0.9)");
          g.addColorStop(1, "rgba(6,2,14,0)");
          ctx.fillStyle = g;
          ctx.fillRect(Math.min(x0, x1) * DPR, 0, 70 * DPR, canvas.height);
        }
      }
      lastFrame = fk;
      dirty = false;
    }
    const fShown = shown >= 0 ? shown : f;

    // overlays
    for (const o of ovs) {
      const sg = segs.find((s) => s.id === o.shot);
      if (!sg) {
        o.el.style.visibility = "hidden";
        continue;
      }
      const local = (pos - sg.start) / sg.vh;
      const fade = Math.min(0.04, 5 / sg.vh); // ~8vh cross-fade, whatever the beat length
      let alpha = 0;
      if (local >= o.a && local <= o.b) alpha = 1;
      if (local > o.a - fade && local < o.a) alpha = (local - (o.a - fade)) / fade;
      if (!o.hold && local > o.b && local < o.b + fade) alpha = 1 - (local - o.b) / fade;
      // held overlays stay up to the end of their beat (and for good on the very last beat)
      if (o.hold && local > o.b && (local < 1 || sg.end >= TOTAL)) alpha = 1;
      if (sg.end >= TOTAL && local >= 1 && local >= o.a) alpha = 1;
      const on = alpha > 0.001;
      if (on !== o.shown) {
        o.shown = on;
        o.el.style.visibility = on ? "visible" : "hidden";
        o.el.classList.toggle("is-on", on);
      }
      if (!on) continue;
      o.el.style.opacity = String(alpha);
      if (o.surf) {
        const q = quadAt(o.shot, o.surf, o.shot === seg.id ? fShown : local < 0.5 ? 0 : sg.frames - 1);
        if (q) {
          // grow a little past the white edge so no white fringe shows
          const cx = (q[0] + q[2] + q[4] + q[6]) / 4, cy = (q[1] + q[3] + q[5] + q[7]) / 4;
          const px = q.map((val, k) => {
            const c = k % 2 ? cy : cx;
            const g = c + (val - c) * 1.03;
            return k % 2 ? rect.y + g * rect.h : rect.x + g * rect.w;
          });
          o.el.style.transform = quadMatrix(o.w, o.h, px);
          o.el.classList.remove("no-track");
        } else {
          // no tracking data: show it as a centred card instead
          o.el.classList.add("no-track");
          const k = Math.min((SW * 0.92) / o.w, (SH * 0.62) / o.h);
          o.el.style.transform = `translate(${(SW - o.w * k) / 2}px, ${(SH - o.h * k) / 2}px) scale(${k})`;
        }
      }
    }

    opts.onPosition({ shot: seg.id, t, total: TOTAL, pos });
    raf = requestAnimationFrame(tick);
  }

  const onResize = () => resize();
  addEventListener("resize", onResize);
  resize();
  raf = requestAnimationFrame(tick);

  return {
    total: TOTAL,
    segs,
    jumpTo(shot: string, t = 0) {
      const s = segs.find((x) => x.id === shot);
      if (!s) return;
      const y = ((s.start + s.vh * t) / 100) * innerHeight;
      if (opts.scrollTo) opts.scrollTo(y);
      else scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
    },
    stop() {
      stopped = true;
      cancelAnimationFrame(raf);
      removeEventListener("resize", onResize);
      for (const b of bmp.values()) b.close();
      bmp.clear();
    },
  };
}
