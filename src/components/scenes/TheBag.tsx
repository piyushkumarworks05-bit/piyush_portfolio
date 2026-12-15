import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { about, sceneVideos } from "../../data/content";
import { useGame } from "../../game";
import { Backdrop, ChapterTag, Rise, Slam } from "../ui/kit";

export default function TheBag() {
  const [open, setOpen] = useState(false);
  const { sfx, addCash } = useGame();
  const reduce = useReducedMotion();

  return (
    <div className="absolute inset-0">
      <Backdrop img="/img/warehouse.webp" video={sceneVideos["the-bag"]} position="center 30%" dim={0.68} />

      <div className="relative flex h-full flex-col gap-5 overflow-y-auto px-6 py-8 sm:px-12 lg:px-20">
        <ChapterTag n={2} title="The Bag · Origin Story" />
        <Rise>
          <h2 className="title-slam max-w-4xl text-4xl text-cream sm:text-6xl">
            {about.quote.split(". ").map((line, i, arr) => (
              <span key={i} className={i === arr.length - 1 ? "neon-pink block" : "block"}>
                {line}
                {i < arr.length - 1 ? "." : ""}
              </span>
            ))}
          </h2>
        </Rise>

        {!open ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4">
            <motion.button
              type="button"
              aria-label="Open the bag of cash"
              onClick={() => {
                sfx("cash");
                addCash(2500);
                setOpen(true);
              }}
              className="group"
              animate={reduce ? undefined : { y: [0, -10, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            >
              <Duffel />
            </motion.button>
            <p className="hud blink text-sm text-gold">Tap the bag</p>
          </div>
        ) : (
          <div className="flex flex-col gap-6 pb-6">
            <div className="grid gap-4 md:grid-cols-3">
              {about.stories.map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 140, rotate: (i - 1) * 14, scale: 0.6 }}
                  animate={{ opacity: 1, y: 0, rotate: (i - 1) * 1.5, scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 18, delay: i * 0.18 }}
                  className="relative border-2 border-gold/80 bg-[#16301f]/90 p-5 shadow-[0_0_30px_rgba(255,209,102,0.25)]"
                >
                  <div className="absolute inset-x-0 top-1/2 h-7 -translate-y-1/2 bg-gold/15" aria-hidden />
                  <p className="hud relative mb-2 text-xs font-bold text-gold">$ {s.label}</p>
                  <p className="relative text-base text-cream sm:text-lg">{s.text}</p>
                </motion.div>
              ))}
            </div>
            <Slam delay={0.8}>
              <p className="title-slam sunset-text text-4xl sm:text-6xl">{about.punchline}</p>
            </Slam>
            <Rise delay={1.1}>
              <p className="max-w-3xl text-base text-cream/90 sm:text-lg">{about.closing}</p>
            </Rise>
          </div>
        )}
      </div>
    </div>
  );
}

function Duffel() {
  return (
    <svg viewBox="0 0 260 170" className="w-60 drop-shadow-[0_0_30px_rgba(255,209,102,0.45)] transition-transform group-hover:scale-105 sm:w-72" aria-hidden>
      <path d="M90 50 C 90 15, 170 15, 170 50" fill="none" stroke="#ffd166" strokeWidth="8" />
      <rect x="20" y="48" width="220" height="110" rx="45" fill="#120a1d" stroke="#ffd166" strokeWidth="5" />
      <line x1="60" y1="60" x2="200" y2="60" stroke="#ff2e88" strokeWidth="4" strokeDasharray="8 6" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={70 + i * 42} y={36 - i * 4} width="38" height="22" rx="2" fill="#2f6b3e" stroke="#ffd166" strokeWidth="2" />
      ))}
      <text x="130" y="122" textAnchor="middle" fontFamily="Anton, Impact" fontSize="46" fill="#ffd166">
        $
      </text>
    </svg>
  );
}
