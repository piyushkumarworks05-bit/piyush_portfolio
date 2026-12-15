import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { contact, profile, sceneVideos } from "../../data/content";
import { useGame } from "../../game";
import { Backdrop, ChapterTag, CityBackdrop, NeonButton } from "../ui/kit";

export default function PostCredits({ onReplay, onResume }: { onReplay: () => void; onResume: () => void }) {
  const [answered, setAnswered] = useState(false);
  const { sfx, addCash } = useGame();
  const video = sceneVideos["post-credits"];

  useEffect(() => {
    if (answered) return;
    sfx("click");
    const t = setInterval(() => sfx("click"), 1100);
    return () => clearInterval(t);
  }, [answered, sfx]);

  const answer = () => {
    sfx("cash");
    addCash(5000);
    setAnswered(true);
  };

  return (
    <div className="absolute inset-0 overflow-hidden">
      {video ? <Backdrop img="/img/garage.webp" video={video} dim={0.45} /> : <CityBackdrop />}

      <div className="relative flex h-full flex-col items-center gap-4 overflow-y-auto px-4 py-6">
        <div className="self-start sm:px-8">
          <ChapterTag n={8} title="Post-Credits Scene" />
        </div>

        {/* The phone */}
        <div
          className={`relative mt-2 flex w-full max-w-sm flex-col rounded-[2.4rem] border-[6px] border-[#1d1228] bg-night/95 p-6 shadow-[0_0_60px_rgba(255,46,136,0.45)] ${
            answered ? "" : "ringing"
          }`}
        >
          <div className="mx-auto mb-4 h-1.5 w-20 rounded-full bg-white/20" aria-hidden />
          {!answered ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <p className="hud text-xs text-teal">Incoming call…</p>
              <div className="h-24 w-24 overflow-hidden rounded-full border-2 border-pink bg-dusk">
                <img src="/img/piyush-cutout.webp" alt="" className="h-[260%] w-auto max-w-none -translate-x-[22%] object-cover" />
              </div>
              <p className="title-slam text-3xl text-cream">{profile.name}</p>
              <p className="text-sm text-cream/70">wants to join your team</p>
              <SlideToAnswer onAnswer={answer} />
            </div>
          ) : (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-4">
              <p className="hud text-xs text-teal">● Connected · 00:01</p>
              <h2 className="title-slam neon-pink text-3xl">{contact.heading}</h2>
              <p className="text-sm text-cream/90">{contact.text}</p>
              <p className="hud break-all text-xs text-gold">{profile.email}</p>
              <div className="grid gap-2">
                <NeonButton href={`mailto:${profile.email}`}>📧 Email me</NeonButton>
                <NeonButton href={profile.linkedin} variant="teal">
                  💼 LinkedIn
                </NeonButton>
                <NeonButton href={profile.github} variant="teal">
                  🐙 GitHub
                </NeonButton>
                <NeonButton href={profile.resume} variant="ghost">
                  📄 Résumé (PDF)
                </NeonButton>
              </div>
            </motion.div>
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-3 pb-4">
          <NeonButton variant="ghost" onClick={onReplay}>
            ↺ Replay the movie
          </NeonButton>
          <NeonButton variant="ghost" onClick={onResume}>
            Résumé mode
          </NeonButton>
        </div>
      </div>
    </div>
  );
}

function SlideToAnswer({ onAnswer }: { onAnswer: () => void }) {
  const track = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const fill = useTransform(x, (v) => `${Math.max(0, v) + 56}px`);
  const reduce = useReducedMotion();

  return (
    <div className="mt-4 w-full">
      <div ref={track} className="relative h-14 w-full overflow-hidden rounded-full border border-teal/50 bg-black/60">
        <motion.div className="absolute inset-y-0 left-0 rounded-full bg-teal/25" style={{ width: fill }} aria-hidden />
        <span className="hud pointer-events-none absolute inset-0 flex items-center justify-center pl-10 text-xs text-cream/70">
          slide to answer ▸▸
        </span>
        <motion.button
          type="button"
          aria-label="Answer the call"
          className="absolute left-1 top-1 flex h-12 w-12 items-center justify-center rounded-full bg-teal text-xl text-night"
          drag={reduce ? false : "x"}
          dragConstraints={track}
          dragElastic={0}
          dragMomentum={false}
          style={{ x }}
          onDragEnd={() => {
            const w = track.current?.offsetWidth ?? 300;
            if (x.get() > w * 0.6) onAnswer();
            else x.set(0);
          }}
          onClick={onAnswer}
        >
          📞
        </motion.button>
      </div>
    </div>
  );
}
