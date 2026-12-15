import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { loadingTips, profile } from "../data/content";

const PRELOAD = ["/img/garage.webp", "/img/warehouse.webp", "/img/piyush-cutout.webp"];

/* Black screen: press any key / tap to start */
export function Boot({ onStart, onSkip, returning }: { onStart: () => void; onSkip: () => void; returning: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Tab" || e.key === "Shift") return;
      if ((e.target as HTMLElement).closest("a,button")) return;
      onStart();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onStart]);

  return (
    <div className="fixed inset-0 flex cursor-pointer flex-col items-center justify-center bg-black px-6 text-center" onClick={onStart}>
      <motion.p
        className="hud text-[10px] text-cream/50 sm:text-xs"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        A {profile.name} production
      </motion.p>
      <motion.h1
        className="title-slam sunset-text mt-3 text-6xl sm:text-8xl"
        initial={{ opacity: 0, letterSpacing: "0.3em" }}
        animate={{ opacity: 1, letterSpacing: "0.01em" }}
        transition={{ duration: 1.4, ease: [0.2, 0.7, 0.2, 1] }}
      >
        Moving Out
      </motion.h1>
      <p className="hud blink mt-10 text-sm text-cream sm:text-base">
        {returning ? "▸ Tap to continue" : "Press any key / tap to start"}
      </p>
      <p className="mt-3 text-xs text-cream/50">Best with sound on 🔊 (it's off until you switch it on)</p>
      <button
        type="button"
        className="hud absolute bottom-6 right-6 text-xs text-cream/70 hover:text-white"
        onClick={(e) => {
          e.stopPropagation();
          onSkip();
        }}
      >
        ⏭ Skip the movie
      </button>
    </div>
  );
}

/* Game-style loading screen with Ken Burns photo, bar and tips */
export function Loading({ onDone }: { onDone: () => void }) {
  const [p, setP] = useState(0);
  const [tip, setTip] = useState(0);

  useEffect(() => {
    let loaded = 0;
    let fake = 0;
    PRELOAD.forEach((src) => {
      const im = new Image();
      im.onload = im.onerror = () => (loaded += 1);
      im.src = src;
    });
    const started = performance.now();
    const t = setInterval(() => {
      fake = Math.min(1, (performance.now() - started) / 2600);
      const real = loaded / PRELOAD.length;
      const v = real === 1 ? fake : Math.min(fake, 0.9);
      setP(v);
      if (fake >= 1 && real === 1) {
        clearInterval(t);
        setTimeout(onDone, 250);
      }
    }, 50);
    const tt = setInterval(() => setTip((x) => (x + 1) % loadingTips.length), 1300);
    return () => {
      clearInterval(t);
      clearInterval(tt);
    };
  }, [onDone]);

  return (
    <div className="fixed inset-0 overflow-hidden bg-black">
      <img src="/img/garage.webp" alt="" className="kenburns absolute inset-0 h-full w-full object-cover opacity-70" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/40" />
      <div className="absolute inset-x-0 top-0 h-[8vh] bg-black" />
      <div className="absolute inset-x-0 bottom-0 flex h-auto flex-col gap-3 bg-black px-6 pb-8 pt-5 sm:px-12">
        <motion.p key={tip} className="text-sm text-cream/90 sm:text-base" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
          {loadingTips[tip]}
        </motion.p>
        <div className="flex items-center gap-4">
          <span className="hud text-xs text-teal">Loading</span>
          <div className="h-2 flex-1 bg-white/10" role="progressbar" aria-valuenow={Math.round(p * 100)} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full bg-gradient-to-r from-pink via-sunset to-gold" style={{ width: `${p * 100}%` }} />
          </div>
          <span className="hud w-10 text-right text-xs text-cream/70">{Math.round(p * 100)}%</span>
        </div>
      </div>
    </div>
  );
}
