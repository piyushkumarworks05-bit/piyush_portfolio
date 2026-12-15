import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { experience, sceneVideos } from "../../data/content";
import { useGame } from "../../game";
import { Backdrop, ChapterTag, CityBackdrop, Rich, Rise, Road } from "../ui/kit";

export default function RearView() {
  const [looked, setLooked] = useState(false);
  const { sfx, addCash } = useGame();
  const reduce = useReducedMotion();
  const video = sceneVideos["rear-view"];

  return (
    <div className="absolute inset-0 overflow-hidden">
      {video ? <Backdrop img="/img/garage.webp" video={video} dim={0.5} /> : <CityBackdrop><Road /></CityBackdrop>}
      <div className="absolute inset-0 bg-night/55" aria-hidden />

      <div className="relative flex h-full flex-col gap-4 overflow-y-auto px-4 py-6 sm:px-12 lg:px-20">
        <ChapterTag n={6} title="Rear-View Mirror · Experience" />

        {/* The mirror */}
        <motion.button
          type="button"
          onClick={() => {
            if (looked) return;
            sfx("whoosh");
            addCash(3000);
            setLooked(true);
          }}
          aria-label="Look in the rear-view mirror to see past experience"
          className={`relative mx-auto w-full max-w-xl shrink-0 overflow-hidden rounded-[999px] border-[6px] border-[#1d1228] shadow-[0_0_30px_rgba(255,46,136,0.4)] ${looked ? "h-20 sm:h-24" : "h-36 sm:h-44"}`}
          layout={!reduce}
        >
          <img
            src="/img/warehouse.webp"
            alt=""
            className="absolute inset-0 h-full w-full -scale-x-100 object-cover [filter:sepia(0.7)_saturate(1.4)_hue-rotate(-20deg)]"
            style={{ objectPosition: "center 18%" }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent" />
          <span className="hud absolute inset-x-0 bottom-2 text-center text-xs font-bold text-white drop-shadow">
            {looked ? "Flashback" : "▸ Tap to look in the mirror"}
          </span>
        </motion.button>

        <Rise>
          <p className="hud text-xs text-pink sm:text-sm">{experience.heading}</p>
          <h2 className="title-slam mt-1 max-w-4xl text-2xl text-cream sm:text-4xl">&ldquo;{experience.quote}&rdquo;</h2>
        </Rise>

        {looked && (
          <div className="grid gap-4 pb-4 md:grid-cols-2">
            {experience.jobs.map((j, k) => (
              <motion.article
                key={j.company}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 40, filter: "sepia(1) blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "sepia(0) blur(0px)" }}
                transition={{ duration: 0.6, delay: 0.15 + k * 0.2 }}
                className="border-2 border-gold/60 bg-night/85 p-5 shadow-[0_0_24px_rgba(255,209,102,0.2)]"
              >
                <p className="hud text-xs text-gold">
                  {j.dates} · {j.place}
                </p>
                <h3 className="title-slam mt-1 text-3xl text-cream sm:text-4xl">{j.company}</h3>
                <p className="hud mt-1 text-xs font-bold text-teal sm:text-sm">{j.title}</p>
                <ul className="mt-3 space-y-2 text-sm text-cream/90 sm:text-base">
                  {j.points.map((p) => (
                    <li key={p} className="flex gap-2">
                      <span className="text-pink" aria-hidden>
                        ▸
                      </span>
                      <span>
                        <Rich text={p} />
                      </span>
                    </li>
                  ))}
                </ul>
              </motion.article>
            ))}
            <p className="italic text-gold md:col-span-2">{experience.caption}</p>
          </div>
        )}
      </div>
    </div>
  );
}
