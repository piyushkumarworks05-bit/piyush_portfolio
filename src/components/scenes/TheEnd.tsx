import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { credits, sceneVideos } from "../../data/content";
import { Backdrop, NeonButton } from "../ui/kit";

export default function TheEnd({ onNext }: { onNext: () => void }) {
  const [rolling, setRolling] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setRolling(true), 2200);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      <div className="absolute inset-0 opacity-40">
        <Backdrop img="/img/garage.webp" video={sceneVideos["the-end"]} dim={0.5} />
      </div>

      <div className="relative flex h-full flex-col items-center justify-center px-6 text-center">
        <motion.h2
          className="title-slam sunset-text text-[22vw] sm:text-[11rem]"
          initial={{ opacity: 0 }}
          animate={{ opacity: rolling ? 0.15 : 1, scale: rolling ? 0.8 : 1 }}
          transition={{ duration: 1.6 }}
        >
          The End
        </motion.h2>

        {rolling && (
          <div className="absolute inset-x-0 top-0 bottom-0 overflow-hidden [mask-image:linear-gradient(transparent,black_15%,black_68%,transparent_82%)]">
            <div className="credits-roll flex h-full flex-col items-center justify-center gap-10 py-10">
              {credits.map((c) => (
                <div key={c.role}>
                  <p className="hud text-xs text-teal sm:text-sm">{c.role}</p>
                  <p className="title-slam mt-1 text-2xl text-cream sm:text-4xl">{c.name}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="absolute bottom-6 left-0 right-0 flex justify-center">
          <NeonButton onClick={onNext} variant="teal">
            Stay for the post-credits scene ▸
          </NeonButton>
        </div>
      </div>
    </div>
  );
}
