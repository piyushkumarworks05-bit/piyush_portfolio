import { useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { playbook, sceneVideos } from "../../data/content";
import { useGame } from "../../game";
import { Backdrop, ChapterTag, Rise } from "../ui/kit";

// Where each target floats in the arena (percent of arena box)
const SPOTS = [
  { x: 6, y: 8 },
  { x: 48, y: 4 },
  { x: 28, y: 32 },
  { x: 55, y: 40 },
  { x: 4, y: 62 },
  { x: 44, y: 72 },
];

export default function Showdown() {
  const [hit, setHit] = useState<number[]>([]);
  const [flash, setFlash] = useState<{ x: number; y: number; id: number } | null>(null);
  const [aim, setAim] = useState<{ x: number; y: number } | null>(null);
  const arena = useRef<HTMLDivElement>(null);
  const { sfx, addCash } = useGame();
  const reduce = useReducedMotion();
  const done = hit.length === playbook.steps.length;

  const shoot = (k: number, e: MouseEvent) => {
    if (hit.includes(k)) return;
    sfx("shot");
    addCash(1000);
    const r = arena.current?.getBoundingClientRect();
    if (r) setFlash({ x: e.clientX - r.left, y: e.clientY - r.top, id: Date.now() });
    setHit((h) => [...h, k]);
  };

  return (
    <div className="absolute inset-0 overflow-hidden">
      <Backdrop img="/img/garage.webp" video={sceneVideos.showdown} dim={0.78} tint="rgba(120,0,60,0.5)" effect="none" />

      <div className="relative flex h-full flex-col gap-4 overflow-y-auto px-4 py-6 sm:px-12 lg:px-20">
        <ChapterTag n={5} title="Showdown · The Playbook" />
        <Rise>
          <h2 className="title-slam max-w-3xl text-3xl text-cream sm:text-5xl">
            &ldquo;{playbook.quote}&rdquo;
          </h2>
          <p className="hud mt-2 text-xs text-gold sm:text-sm">Shoot down every blocker standing between an idea and a shipped product</p>
        </Rise>

        <div className="flex flex-1 flex-col gap-5 lg:flex-row">
          {/* Arena */}
          <div
            ref={arena}
            className="relative flex min-h-56 flex-1 flex-wrap content-start gap-3 border border-pink/30 bg-black/30 p-3 sm:block sm:min-h-80 sm:p-0 lg:min-h-0 [@media(pointer:fine)]:cursor-none"
            onMouseMove={(e) => {
              const r = arena.current?.getBoundingClientRect();
              if (r) setAim({ x: e.clientX - r.left, y: e.clientY - r.top });
            }}
            onMouseLeave={() => setAim(null)}
          >
            {playbook.steps.map((s, k) => {
              const isHit = hit.includes(k);
              return (
                <motion.button
                  key={s.target}
                  type="button"
                  disabled={isHit}
                  onClick={(e) => shoot(k, e)}
                  aria-label={`Shoot: ${s.target}`}
                  className="hud relative border-2 sm:absolute sm:left-[var(--x)] sm:top-[var(--y)] border-pink bg-night/90 px-3 py-2 text-xs font-bold text-white shadow-[0_0_18px_rgba(255,46,136,0.55)] sm:text-sm [@media(pointer:fine)]:cursor-none"
                  style={{ "--x": `${SPOTS[k].x}%`, "--y": `${SPOTS[k].y}%` } as CSSProperties}
                  animate={
                    isHit
                      ? { opacity: 0, scale: 1.6, rotate: k % 2 ? 25 : -25 }
                      : reduce
                        ? {}
                        : { y: [0, -10, 0], x: [0, k % 2 ? 8 : -8, 0] }
                  }
                  transition={isHit ? { duration: 0.35 } : { duration: 2 + k * 0.3, repeat: Infinity, ease: "easeInOut" }}
                >
                  ✕ {s.target}
                </motion.button>
              );
            })}

            <AnimatePresence>
              {flash && (
                <motion.div
                  key={flash.id}
                  className="pointer-events-none absolute h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#fff,#ffd166_30%,#ff2e88_55%,transparent_70%)]"
                  style={{ left: flash.x, top: flash.y }}
                  initial={{ scale: 0.2, opacity: 1 }}
                  animate={{ scale: 1.4, opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  aria-hidden
                />
              )}
            </AnimatePresence>

            {aim && (
              <svg
                className="pointer-events-none absolute h-12 w-12 -translate-x-1/2 -translate-y-1/2"
                style={{ left: aim.x, top: aim.y }}
                viewBox="0 0 48 48"
                aria-hidden
              >
                <circle cx="24" cy="24" r="16" fill="none" stroke="#2de2e6" strokeWidth="2" />
                <line x1="24" y1="0" x2="24" y2="14" stroke="#2de2e6" strokeWidth="2" />
                <line x1="24" y1="34" x2="24" y2="48" stroke="#2de2e6" strokeWidth="2" />
                <line x1="0" y1="24" x2="14" y2="24" stroke="#2de2e6" strokeWidth="2" />
                <line x1="34" y1="24" x2="48" y2="24" stroke="#2de2e6" strokeWidth="2" />
                <circle cx="24" cy="24" r="2" fill="#ff2e88" />
              </svg>
            )}

            {done && (
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="title-slam sunset-text text-center text-4xl sm:text-6xl">Area cleared.</p>
              </div>
            )}
          </div>

          {/* Playbook revealed by hits */}
          <ol className="grid gap-2 lg:w-[22rem]">
            {playbook.steps.map((s, k) => {
              const shown = hit.includes(k);
              return (
                <li
                  key={s.step}
                  className={`border-l-4 px-3 py-2 transition-colors ${shown ? "border-teal bg-night/85" : "border-white/15 bg-black/40"}`}
                >
                  <p className="hud text-[10px] text-cream/60">Step {k + 1}</p>
                  {shown ? (
                    <motion.div initial={{ opacity: 0, x: reduce ? 0 : 20 }} animate={{ opacity: 1, x: 0 }}>
                      <p className="title-slam neon-teal text-xl">{s.step}</p>
                      <p className="text-sm text-cream/90">{s.detail}</p>
                    </motion.div>
                  ) : (
                    <p className="hud text-sm text-cream/30">??? · shoot a target</p>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}
