import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { sceneVideos, skills } from "../../data/content";
import { useGame } from "../../game";
import { Backdrop, ChapterTag, NeonButton, Rise, Road } from "../ui/kit";

export default function TheChase() {
  const [unlocked, setUnlocked] = useState(0);
  const [boost, setBoost] = useState(false);
  const { sfx, addCash } = useGame();
  const reduce = useReducedMotion();
  const total = skills.categories.length;
  const done = unlocked >= total;

  useEffect(() => {
    sfx("siren");
  }, [sfx]);

  const nitro = () => {
    if (done) return;
    sfx("nitro");
    addCash(1200);
    setUnlocked((u) => u + 1);
    if (!reduce) {
      setBoost(true);
      setTimeout(() => setBoost(false), 500);
    }
  };

  return (
    <div className="absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute inset-0"
        animate={boost ? { scale: 1.08, x: [0, -6, 6, -3, 0] } : { scale: 1, x: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Backdrop img="/img/warehouse.webp" video={sceneVideos["the-chase"]} position="center 25%" dim={0.72} effect="none" />
        <Road fast />
      </motion.div>
      {/* police lights */}
      <div className="siren-red pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-[radial-gradient(ellipse_at_left,rgba(255,30,60,0.55),transparent_65%)]" aria-hidden />
      <div className="siren-blue pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(ellipse_at_right,rgba(40,90,255,0.6),transparent_65%)]" aria-hidden />
      {boost && <div className="speed-lines pointer-events-none absolute inset-[-20%]" aria-hidden />}

      <div className="relative flex h-full flex-col gap-4 overflow-y-auto px-4 py-6 sm:px-12 lg:px-20">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ChapterTag n={4} title="The Chase · The Arsenal" />
          <span className="hud blink text-xs font-bold text-[#ff4b5c] sm:text-sm">● Police in pursuit</span>
        </div>
        <Rise>
          <h2 className="title-slam max-w-4xl text-3xl text-cream sm:text-5xl">
            &ldquo;{skills.quote}&rdquo;
          </h2>
        </Rise>

        <div className="grid flex-1 content-start grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3">
          {skills.categories.map((c, k) => {
            const open = k < unlocked;
            return (
              <div
                key={c.name}
                className={`relative min-h-24 overflow-hidden border-2 p-3 transition-colors sm:min-h-28 sm:p-4 ${
                  open ? "border-teal bg-night/85 shadow-[0_0_22px_rgba(45,226,230,0.35)]" : "border-white/15 bg-black/50"
                }`}
              >
                <AnimatePresence mode="wait">
                  {open ? (
                    <motion.div key="open" initial={{ opacity: 0, x: reduce ? 0 : 40 }} animate={{ opacity: 1, x: 0 }}>
                      <p className="hud text-xs text-gold">Gate {String(k + 1).padStart(2, "0")} · unlocked</p>
                      <h3 className="title-slam neon-teal mt-1 text-2xl sm:text-3xl">{c.name}</h3>
                      <p className="mt-1 text-xs text-cream/90 sm:text-sm">{c.items}</p>
                    </motion.div>
                  ) : (
                    <motion.div key="locked" exit={{ opacity: 0 }} className="flex h-full flex-col items-center justify-center gap-1 text-cream/40">
                      <span className="text-2xl" aria-hidden>
                        🔒
                      </span>
                      <span className="hud text-xs">Gate {String(k + 1).padStart(2, "0")}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        <div className="sticky bottom-0 -mx-4 flex flex-col items-center gap-2 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-4 pb-2 pt-6">
          {done ? (
            <p className="title-slam sunset-text text-center text-3xl sm:text-4xl">Lost them. For now.</p>
          ) : (
            <>
              <NeonButton onClick={nitro} className="min-w-56 text-lg">
                🔥 NITRO ({unlocked}/{total})
              </NeonButton>
              <p className="hud text-[10px] text-cream/60 sm:text-xs">Each boost unlocks a skill gate</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
