import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { musicTrack } from "./data/content";

/* Shared game state: sound on/off, sound effects, and the cash counter. */

export type Sfx = "whoosh" | "click" | "shot" | "nitro" | "siren" | "zip" | "cash" | "slam";

type Game = {
  soundOn: boolean;
  musicMissing: boolean;
  toggleSound: () => void;
  sfx: (s: Sfx) => void;
  cash: number;
  addCash: (n: number) => void;
};

const GameCtx = createContext<Game | null>(null);

export function useGame() {
  const g = useContext(GameCtx);
  if (!g) throw new Error("useGame outside provider");
  return g;
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [soundOn, setSoundOn] = useState(false);
  const [musicMissing, setMusicMissing] = useState(false);
  const [cash, setCash] = useState(0);
  const ctxRef = useRef<AudioContext | null>(null);
  const musicRef = useRef<HTMLAudioElement | null>(null);

  const toggleSound = useCallback(() => {
    setSoundOn((on) => {
      const next = !on;
      if (next) {
        if (!ctxRef.current) ctxRef.current = new AudioContext();
        void ctxRef.current.resume();
        if (!musicRef.current) {
          musicRef.current = new Audio(musicTrack);
          musicRef.current.loop = true;
          musicRef.current.volume = 0.55;
        }
        musicRef.current.play().catch(() => setMusicMissing(true));
      } else {
        musicRef.current?.pause();
      }
      return next;
    });
  }, []);

  useEffect(() => () => musicRef.current?.pause(), []);

  const sfx = useCallback(
    (s: Sfx) => {
      const ctx = ctxRef.current;
      if (!soundOn || !ctx) return;
      synth(ctx, s);
    },
    [soundOn]
  );

  const addCash = useCallback((n: number) => setCash((c) => c + n), []);

  return (
    <GameCtx.Provider value={{ soundOn, musicMissing, toggleSound, sfx, cash, addCash }}>
      {children}
    </GameCtx.Provider>
  );
}

/* ---- Tiny synthesizer: all sound effects are generated, no files needed ---- */

function noise(ctx: AudioContext, seconds: number) {
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  return src;
}

function synth(ctx: AudioContext, s: Sfx) {
  const t = ctx.currentTime;
  const out = ctx.createGain();
  out.connect(ctx.destination);

  const env = (g: GainNode, peak: number, attack: number, release: number) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);
  };

  if (s === "whoosh" || s === "zip") {
    const n = noise(ctx, 0.5);
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.Q.value = s === "zip" ? 8 : 1.2;
    f.frequency.setValueAtTime(s === "zip" ? 1800 : 300, t);
    f.frequency.exponentialRampToValueAtTime(s === "zip" ? 5000 : 2600, t + 0.35);
    n.connect(f).connect(out);
    env(out, s === "zip" ? 0.25 : 0.35, 0.08, 0.35);
    n.start(t);
    n.stop(t + 0.5);
  } else if (s === "click") {
    const o = ctx.createOscillator();
    o.type = "square";
    o.frequency.setValueAtTime(880, t);
    o.connect(out);
    env(out, 0.08, 0.005, 0.06);
    o.start(t);
    o.stop(t + 0.08);
  } else if (s === "shot") {
    const n = noise(ctx, 0.3);
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(4000, t);
    f.frequency.exponentialRampToValueAtTime(200, t + 0.25);
    n.connect(f).connect(out);
    env(out, 0.6, 0.002, 0.25);
    n.start(t);
    n.stop(t + 0.3);
  } else if (s === "nitro") {
    const o = ctx.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(90, t);
    o.frequency.exponentialRampToValueAtTime(420, t + 0.5);
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 1400;
    o.connect(f).connect(out);
    env(out, 0.18, 0.05, 0.5);
    o.start(t);
    o.stop(t + 0.6);
  } else if (s === "siren") {
    const o = ctx.createOscillator();
    o.type = "triangle";
    [0, 0.25, 0.5, 0.75].forEach((dt, i) => o.frequency.setValueAtTime(i % 2 ? 660 : 880, t + dt));
    o.connect(out);
    out.gain.setValueAtTime(0.07, t);
    out.gain.exponentialRampToValueAtTime(0.0001, t + 1);
    o.start(t);
    o.stop(t + 1);
  } else if (s === "cash") {
    [1320, 1760].forEach((fr, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.value = fr;
      g.gain.setValueAtTime(0.0001, t + i * 0.08);
      g.gain.exponentialRampToValueAtTime(0.12, t + i * 0.08 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.08 + 0.25);
      o.connect(g).connect(out);
      out.gain.value = 1;
      o.start(t + i * 0.08);
      o.stop(t + i * 0.08 + 0.3);
    });
  } else if (s === "slam") {
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.4);
    o.connect(out);
    env(out, 0.7, 0.005, 0.45);
    o.start(t);
    o.stop(t + 0.5);
  }
}
