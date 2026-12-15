import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { missions, sceneVideos, sideQuests, sideQuestsIntro, type Mission } from "../../data/content";
import { useGame } from "../../game";
import { Backdrop, ChapterTag, CityBackdrop, NeonButton, Road } from "../ui/kit";

const TOTAL = missions.length + 1; // + side quests billboard

export default function DriftCity() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [drifting, setDrifting] = useState(false);
  const [open, setOpen] = useState<Mission | null>(null);
  const { sfx, addCash } = useGame();
  const reduce = useReducedMotion();

  const go = (d: number) => {
    const next = i + d;
    if (next < 0 || next >= TOTAL) return;
    setDir(d);
    setI(next);
    sfx("whoosh");
    if (d > 0) addCash(1500);
    if (!reduce) {
      setDrifting(true);
      setTimeout(() => setDrifting(false), 550);
    }
  };

  const video = sceneVideos["drift-city"];

  return (
    <div className="absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute inset-0"
        animate={drifting ? { rotate: dir * -4, x: dir * -30, scale: 1.06 } : { rotate: 0, x: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 120, damping: 14 }}
      >
        {video ? <Backdrop img="/img/garage.webp" video={video} dim={0.35} /> : <CityBackdrop night><Road fast={drifting} /></CityBackdrop>}
      </motion.div>

      {/* tyre smoke */}
      <AnimatePresence>
        {drifting && (
          <motion.div
            className="pointer-events-none absolute bottom-0 h-1/3 w-2/3 rounded-full bg-white/25 blur-3xl"
            style={{ [dir > 0 ? "left" : "right"]: "-10%" }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1.2 }}
            exit={{ opacity: 0 }}
            aria-hidden
          />
        )}
      </AnimatePresence>

      <div className="relative flex h-full flex-col gap-3 px-4 py-6 sm:px-12 lg:px-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ChapterTag n={3} title="Drift City · The Missions" />
          <div className="flex gap-1.5" aria-label={`Billboard ${i + 1} of ${TOTAL}`}>
            {Array.from({ length: TOTAL }, (_, k) => (
              <span key={k} className={`h-2 w-6 ${k === i ? "bg-pink" : k < i ? "bg-teal" : "bg-white/25"}`} />
            ))}
          </div>
        </div>

        <div className="flex flex-1 items-start justify-center pt-2 sm:items-center sm:pt-0">
          <AnimatePresence mode="wait" custom={dir}>
            <motion.div
              key={i}
              custom={dir}
              initial={reduce ? { opacity: 0 } : { opacity: 0, x: dir * 400, rotateY: dir * -35, skewX: dir * -6 }}
              animate={{ opacity: 1, x: 0, rotateY: 0, skewX: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, x: dir * -400, rotateY: dir * 35 }}
              transition={{ type: "spring", stiffness: 160, damping: 20 }}
              drag={reduce ? false : "x"}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.4}
              onDragEnd={(_, info) => {
                if (info.offset.x < -80) go(1);
                else if (info.offset.x > 80) go(-1);
              }}
              className="w-full max-w-3xl cursor-grab active:cursor-grabbing [perspective:900px]"
            >
              {i < missions.length ? (
                <Billboard m={missions[i]} onOpen={() => setOpen(missions[i])} />
              ) : (
                <SideQuests />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-center gap-3 pb-2">
          <NeonButton variant="ghost" onClick={() => go(-1)} className={i === 0 ? "invisible" : ""}>
            ◂ Back
          </NeonButton>
          <NeonButton onClick={() => go(1)} className={i === TOTAL - 1 ? "invisible" : "min-w-48"}>
            Drift ▸ next
          </NeonButton>
        </div>
        <p className="hud -mt-1 text-center text-[10px] text-cream/60 sm:text-xs">Swipe the billboard or hit drift</p>
      </div>

      <AnimatePresence>{open && <MissionModal m={open} onClose={() => setOpen(null)} />}</AnimatePresence>
    </div>
  );
}

function StatusChip({ s }: { s: Mission["status"] }) {
  const c = s === "LIVE" ? "bg-teal text-night" : s === "PROTOTYPE" ? "bg-gold text-night" : "bg-white/20 text-cream";
  return <span className={`hud px-2 py-0.5 text-[10px] font-bold sm:text-xs ${c}`}>{s === "LIVE" ? "● LIVE" : s}</span>;
}

function Billboard({ m, onOpen }: { m: Mission; onOpen: () => void }) {
  return (
    <div className="relative border-4 border-pink bg-night/85 p-5 shadow-[0_0_40px_rgba(255,46,136,0.55),inset_0_0_30px_rgba(255,46,136,0.25)] backdrop-blur-sm sm:p-8">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="hud text-xs font-bold text-teal sm:text-sm">Mission {m.number}</span>
        <StatusChip s={m.status} />
      </div>
      <h3 className="title-slam sunset-text text-5xl sm:text-7xl">{m.name}</h3>
      <p className="mt-3 text-lg font-semibold text-cream sm:text-2xl">&ldquo;{m.tagline}&rdquo;</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <NeonButton onClick={onOpen}>View mission</NeonButton>
        {m.url && (
          <NeonButton href={m.url} variant="teal">
            ▶ {m.linkLabel}
          </NeonButton>
        )}
      </div>
      {/* billboard legs */}
      <div className="absolute -bottom-10 left-[18%] hidden h-10 w-2 bg-[#2a1840] sm:block" aria-hidden />
      <div className="absolute -bottom-10 right-[18%] hidden h-10 w-2 bg-[#2a1840] sm:block" aria-hidden />
    </div>
  );
}

function SideQuests() {
  return (
    <div className="border-4 border-teal bg-night/85 p-5 shadow-[0_0_40px_rgba(45,226,230,0.45)] backdrop-blur-sm sm:p-8">
      <p className="hud text-xs font-bold text-gold sm:text-sm">🎮 Side quests unlocked</p>
      <h3 className="title-slam neon-teal mt-1 text-4xl sm:text-6xl">Side Quests</h3>
      <p className="mt-1 text-cream/80">{sideQuestsIntro}</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {sideQuests.map((q) => (
          <div key={q.id} className="border border-white/20 bg-white/5 p-4">
            <h4 className="title-slam text-3xl text-cream">{q.name}</h4>
            <p className="mt-1 font-semibold text-pink">&ldquo;{q.tagline}&rdquo;</p>
            <p className="mt-1 text-sm text-cream/80">{q.detail}</p>
            <div className="mt-3">
              {q.url ? (
                <NeonButton href={q.url} variant="teal">
                  ▶ {q.linkLabel}
                </NeonButton>
              ) : (
                <span className="hud text-xs text-cream/60">▶ {q.linkLabel}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MissionModal({ m, onClose }: { m: Mission; onClose: () => void }) {
  const reduce = useReducedMotion();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const rows: [string, string][] = [
    ["The problem", m.problem],
    ["What I built", m.built],
    ["The call I made", m.call],
    ["Result", m.result],
  ];

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={`Mission ${m.number}: ${m.name}`}
        className="relative max-h-[92dvh] w-full max-w-2xl overflow-y-auto border-t-4 border-pink bg-dusk p-6 shadow-[0_0_60px_rgba(255,46,136,0.4)] sm:border-4 sm:p-8"
        initial={{ y: reduce ? 0 : 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: reduce ? 0 : 60, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          autoFocus
          onClick={onClose}
          aria-label="Close mission"
          className="hud absolute right-3 top-3 h-11 w-11 text-xl text-cream hover:text-pink"
        >
          ✕
        </button>
        <div className="flex items-center gap-3">
          <span className="hud text-sm font-bold text-teal">Mission {m.number}</span>
          <StatusChip s={m.status} />
        </div>
        <h3 className="title-slam sunset-text mt-2 text-5xl sm:text-6xl">{m.name}</h3>
        <p className="mt-2 text-lg font-semibold text-cream">&ldquo;{m.tagline}&rdquo;</p>
        <dl className="mt-6 space-y-4">
          {rows.map(([k, v]) => (
            <div key={k} className="border-l-4 border-pink/70 pl-4">
              <dt className="hud text-xs font-bold text-pink">{k}</dt>
              <dd className="mt-1 text-cream/90">{v}</dd>
            </div>
          ))}
        </dl>
        {m.caption && <p className="mt-5 italic text-gold">{m.caption}</p>}
        {m.url && (
          <div className="mt-6">
            <NeonButton href={m.url}>▶ {m.linkLabel}</NeonButton>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
