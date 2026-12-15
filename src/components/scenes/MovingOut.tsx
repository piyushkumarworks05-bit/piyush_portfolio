import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { profile, sceneVideos } from "../../data/content";
import { useGame } from "../../game";
import { Backdrop, ChapterTag, HoldButton, NeonButton, Rise, Slam } from "../ui/kit";

export default function MovingOut({ onNext }: { onNext: () => void }) {
  const [zipped, setZipped] = useState(false);
  const { sfx, addCash } = useGame();
  const reduce = useReducedMotion();

  return (
    <div className="absolute inset-0">
      <div className={`absolute inset-0 transition-[filter] duration-700 ${zipped ? "md:blur-md" : ""}`}>
        <Backdrop img="/img/garage.webp" video={sceneVideos["moving-out"]} effect="drone" dim={zipped ? 0.62 : 0.45} />
      </div>

      {zipped && (
        <motion.img
          src="/img/piyush-cutout.webp"
          alt="Piyush Kumar in a black leather jacket, white tank top, chain and combat boots"
          className="pointer-events-none absolute bottom-0 right-[2%] hidden h-[88%] w-auto drop-shadow-[0_0_40px_rgba(255,46,136,0.45)] md:block lg:right-[6%]"
          initial={{ opacity: 0, x: reduce ? 0 : 120 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}
        />
      )}

      <div className="relative flex h-full flex-col justify-center-safe gap-6 overflow-y-auto px-6 py-6 sm:px-12 lg:px-20">
        <ChapterTag n={1} title="Moving Out" />

        {!zipped ? (
          <div className="flex max-w-xl flex-col items-start gap-6">
            <Rise>
              <p className="title-slam text-5xl text-cream sm:text-7xl">
                Bags packed.
                <br />
                <span className="neon-pink">Story starts now.</span>
              </p>
            </Rise>
            <Rise delay={0.3}>
              <Suitcase />
            </Rise>
            <Rise delay={0.5}>
              <HoldButton
                label="Hold to zip the suitcase"
                onDone={() => {
                  sfx("slam");
                  addCash(1000);
                  setZipped(true);
                }}
              />
            </Rise>
          </div>
        ) : (
          <div className="flex max-w-2xl flex-col items-start gap-4">
            <Slam>
              <h1 className="title-slam sunset-text text-[19vw] sm:text-[7rem] xl:text-[9rem]">
                {profile.firstName}
                <br />
                {profile.lastName}
              </h1>
            </Slam>
            <Rise delay={0.35}>
              <p className="hud text-sm font-bold text-teal sm:text-lg">{profile.role}</p>
            </Rise>
            <Rise delay={0.55}>
              <p className="title-slam neon-pink text-3xl sm:text-5xl">&ldquo;{profile.hook}&rdquo;</p>
            </Rise>
            <Rise delay={0.75}>
              <p className="max-w-lg text-base text-cream/90 sm:text-lg">{profile.oneLine}</p>
              <p className="hud mt-3 text-xs text-gold sm:text-sm">▸ Looking for: {profile.lookingFor}</p>
            </Rise>
            <Rise delay={0.95} className="flex flex-wrap gap-3 pt-2">
              <NeonButton href={`mailto:${profile.email}`}>Say hi</NeonButton>
              <NeonButton href={profile.linkedin} variant="teal">
                LinkedIn
              </NeonButton>
              <NeonButton href={profile.resume} variant="ghost">
                Résumé (PDF)
              </NeonButton>
            </Rise>
            <Rise delay={1.2}>
              <button type="button" onClick={onNext} className="hud mt-2 text-sm text-cream/80 underline-offset-4 hover:text-white hover:underline">
                Next: grab the bag ▸
              </button>
            </Rise>
          </div>
        )}
      </div>
    </div>
  );
}

function Suitcase() {
  return (
    <svg viewBox="0 0 220 150" className="w-44 drop-shadow-[0_0_18px_rgba(45,226,230,0.5)] sm:w-56" aria-hidden>
      <rect x="80" y="8" width="60" height="22" rx="8" fill="none" stroke="#2de2e6" strokeWidth="6" />
      <rect x="10" y="28" width="200" height="115" rx="14" fill="#1a0b2e" stroke="#2de2e6" strokeWidth="4" />
      <line x1="10" y1="70" x2="210" y2="70" stroke="#ff2e88" strokeWidth="3" strokeDasharray="6 5" />
      <rect x="150" y="62" width="16" height="16" rx="3" fill="#ffd166" />
      <rect x="40" y="28" width="10" height="115" fill="#2de2e6" opacity="0.35" />
      <rect x="170" y="28" width="10" height="115" fill="#2de2e6" opacity="0.35" />
    </svg>
  );
}
