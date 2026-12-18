import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import "./trailer.css";

const files = import.meta.glob("../../footage/clips/0[1-9].mp4", {
  eager: true, query: "?url", import: "default",
}) as Record<string, string>;

// Source time in seconds. Let the walk breathe, accelerate through the chase,
// then hold on the handcuffs. Keep the existing smoke-free edit.
const cuts = [
  [0, 5.5], [0, 1.9], [3.85, 6.95], [1.9, 4.6], [4.55, 7.95],
  [0, 2.25], [1.95, 3.65], [0.3, 4.65], [2.04, 3.4],
];
const reels = cuts.map(([start, end], i) => ({
  start, end, src: files[`../../footage/clips/0${i + 1}.mp4`],
}));

export default function Trailer({ onEnter, onResume }: {
  onEnter: () => void; onResume: () => void;
}) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(!!reduced);
  const [muted, setMuted] = useState(true);
  const [failed, setFailed] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const shot = reels[index];

  useEffect(() => {
    const video = stage.current?.querySelector("video");
    if (!video || !shot || paused) return;
    let active = true;
    let frame = 0;
    const tick = () => {
      if (video.currentTime >= shot.end || video.ended) {
        video.pause();
        setIndex(index + 1);
        return;
      }
      stage.current?.parentElement?.style.setProperty("--progress",
        String(Math.max(0, (video.currentTime - shot.start) / (shot.end - shot.start))));
      frame = requestAnimationFrame(tick);
    };
    video.play().then(() => {
      if (active) tick();
    }).catch(() => {
      if (active) setPaused(true);
    });
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      video.pause();
    };
  }, [index, paused, shot]);

  return (
    <main className="trailer">
      <header><span>Piyush Kumar &nbsp; / &nbsp; AI Product Builder</span>
        <button onClick={onResume}>Résumé ↗</button></header>
      <section>
        <h1>Moving <em>Out</em></h1>
        <div className="reel" ref={stage}>
          {!failed && reels.slice(index, index + 2).map(({ src, start }, offset) =>
            <video key={src} hidden={offset !== 0} playsInline muted={muted}
              aria-label="Moving Out cinematic portfolio trailer"
              preload="auto" src={src + "#t=" + start}
              onError={() => { if (!offset) setFailed(true); }} />
          )}
          {(!shot || failed) && <div className="credits">
            {failed ? "Trailer unavailable" : "Piyush Kumar"}
          </div>}
        </div>
        <div className="splices" aria-hidden>
          {reels.map(({src}, i) => <i key={src} className={i < index ? "past" : i === index ? "now" : ""} />)}
        </div>
        {!failed && <div className="transport">
          <button onClick={() => {
            if (!shot) { setIndex(0); setPaused(false); }
            else setPaused(!paused);
          }}>{!shot ? "↻ Replay" : paused ? "▶ Play" : "Ⅱ Pause"}</button>
          <span>{shot ? "Scene 0" + (index + 1) + " / 09" : "End credits"}</span>
          <button onClick={() => setMuted(!muted)}>Sound {muted ? "off" : "on"}</button>
        </div>}
      </section>
      <button className="enter" onClick={onEnter}>Enter portfolio &nbsp; →</button>
    </main>
  );
}
