import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useGame } from "../../game";

/* ---------- Photo / video background for a scene ---------- */
export function Backdrop({
  img,
  video,
  effect = "kenburns",
  position = "center",
  dim = 0.55,
  tint,
}: {
  img: string;
  video?: string;
  effect?: "kenburns" | "drone" | "none";
  position?: string;
  dim?: number;
  tint?: string;
}) {
  const [videoFailed, setVideoFailed] = useState(false);
  const useVideo = video && !videoFailed;
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      {useVideo ? (
        <video
          className="h-full w-full object-cover"
          src={video}
          poster={img}
          autoPlay
          muted
          loop
          playsInline
          onError={() => setVideoFailed(true)}
        />
      ) : (
        <img
          src={img}
          alt=""
          className={`h-full w-full object-cover ${effect === "none" ? "" : effect}`}
          style={{ objectPosition: position }}
        />
      )}
      <div className="absolute inset-0" style={{ background: `rgba(11,6,20,${dim})` }} />
      {tint && <div className="absolute inset-0 mix-blend-color" style={{ background: tint }} />}
      <div className="vignette" />
    </div>
  );
}

const SUN_MASK =
  "linear-gradient(180deg,#000 52%,transparent 52% 56%,#000 56% 64%,transparent 64% 69%,#000 69% 77%,transparent 77% 83%,#000 83%)";

/* ---------- Neon dusk sky + skyline + palms, drawn in SVG ---------- */
export function CityBackdrop({ night = false, children }: { night?: boolean; children?: ReactNode }) {
  const buildings = Array.from({ length: 34 }, (_, i) => {
    const w = 22 + ((i * 37) % 30);
    const h = 70 + ((i * 53) % 170);
    return { x: i * 30 - 10, w, h };
  });
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <div
        className="absolute inset-0"
        style={{
          background: night
            ? "linear-gradient(180deg,#05020c 0%,#1a0b2e 45%,#5a1a5e 70%,#ff2e88 100%)"
            : "linear-gradient(180deg,#1a0b2e 0%,#5b1f78 30%,#ff2e88 62%,#ff8a3d 82%,#ffd166 100%)",
        }}
      />
      {/* sun */}
      {!night && (
        <div
          className="absolute left-1/2 top-[46%] h-[38vmin] w-[38vmin] -translate-x-1/2 rounded-full"
          style={{
            background: "linear-gradient(180deg,#ffe29a,#ff8a3d 55%,#ff2e88)",
            maskImage: SUN_MASK,
            WebkitMaskImage: SUN_MASK,
            opacity: 0.9,
          }}
        />
      )}
      <svg className="absolute bottom-[34%] left-0 h-[34%] w-full" viewBox="0 0 1000 260" preserveAspectRatio="xMidYMax slice">
        {buildings.map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={260 - b.h} width={b.w} height={b.h} fill="#1c0d30" stroke="#ff2e88" strokeOpacity="0.15" />
            {Array.from({ length: Math.floor(b.h / 22) }, (_, r) => (
              <rect
                key={r}
                x={b.x + 5}
                y={260 - b.h + 8 + r * 22}
                width={b.w - 10}
                height={3}
                fill={(i + r) % 4 === 0 ? "#2de2e6" : "#ff4fa3"}
                opacity={(i * 7 + r * 3) % 5 === 0 ? 0.8 : 0.12}
              />
            ))}
          </g>
        ))}
      </svg>
      <Palm className="absolute bottom-[30%] left-[-2%] h-[55%]" />
      <Palm className="absolute bottom-[30%] right-[-3%] h-[62%] -scale-x-100" />
      <Palm className="absolute bottom-[30%] left-[14%] hidden h-[38%] md:block" />
      {/* ground */}
      <div className="absolute inset-x-0 bottom-0 h-[34%]" style={{ background: "linear-gradient(180deg,#140821,#05020c)" }} />
      {children}
    </div>
  );
}

export function Palm({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 400" fill="#0c0517">
      <path d="M100 400 C 96 300, 92 220, 108 120 L 116 122 C 104 220, 110 300, 112 400 Z" />
      <path d="M110 120 C 60 90, 20 110, 0 150 C 40 115, 80 112, 110 128 Z" />
      <path d="M110 120 C 160 85, 190 105, 200 150 C 165 112, 135 112, 112 128 Z" />
      <path d="M110 118 C 80 60, 40 50, 10 70 C 55 62, 85 85, 108 126 Z" />
      <path d="M112 118 C 140 55, 175 45, 198 72 C 160 62, 135 88, 114 126 Z" />
      <path d="M110 116 C 108 70, 95 40, 70 20 C 100 45, 112 80, 114 124 Z" />
    </svg>
  );
}

/* ---------- Perspective road with rushing lane stripes ---------- */
export function Road({ fast = false }: { fast?: boolean }) {
  return (
    <div className="absolute inset-x-0 bottom-0 h-[34%] overflow-hidden [perspective:300px]" aria-hidden>
      <div
        className="absolute bottom-[-40%] left-1/2 h-[180%] w-[70%] -translate-x-1/2 origin-bottom [transform:rotateX(62deg)]"
        style={{ background: "linear-gradient(90deg,#ff2e88 0 1%,#1b1026 1% 99%,#2de2e6 99%)" }}
      >
        <div className={`road-lines absolute inset-0 ${fast ? "road-fast" : ""}`} />
      </div>
    </div>
  );
}

/* ---------- Buttons ---------- */
type BtnProps = {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  variant?: "pink" | "teal" | "ghost";
  className?: string;
  download?: boolean;
};

export function NeonButton({ children, onClick, href, variant = "pink", className = "", download }: BtnProps) {
  const { sfx } = useGame();
  const styles = {
    pink: "bg-pink text-white shadow-[0_0_24px_rgba(255,46,136,0.55)] hover:bg-hot",
    teal: "border-2 border-teal text-teal hover:bg-teal hover:text-night shadow-[0_0_18px_rgba(45,226,230,0.35)]",
    ghost: "border border-white/30 text-cream hover:border-white hover:bg-white/10",
  }[variant];
  const cls = `hud inline-flex min-h-11 items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold transition-colors [clip-path:polygon(8px_0,100%_0,calc(100%-8px)_100%,0_100%)] ${styles} ${className}`;
  if (href) {
    const external = href.startsWith("http");
    return (
      <a
        href={href}
        className={cls}
        onMouseEnter={() => sfx("whoosh")}
        onClick={onClick}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        download={download || undefined}
      >
        {children}
      </a>
    );
  }
  return (
    <button
      type="button"
      className={cls}
      onMouseEnter={() => sfx("whoosh")}
      onClick={() => {
        sfx("click");
        onClick?.();
      }}
    >
      {children}
    </button>
  );
}

/* ---------- Press-and-hold button (keyboard: Enter/Space completes) ---------- */
export function HoldButton({ label, onDone, ms = 900 }: { label: string; onDone: () => void; ms?: number }) {
  const [p, setP] = useState(0);
  const raf = useRef(0);
  const start = useRef(0);
  const done = useRef(false);
  const { sfx } = useGame();

  const tick = () => {
    const v = Math.min(1, (performance.now() - start.current) / ms);
    setP(v);
    if (v >= 1) {
      if (!done.current) {
        done.current = true;
        onDone();
      }
      return;
    }
    raf.current = requestAnimationFrame(tick);
  };
  const begin = () => {
    if (done.current) return;
    sfx("zip");
    start.current = performance.now();
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(tick);
  };
  const end = () => {
    if (done.current) return;
    cancelAnimationFrame(raf.current);
    setP(0);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return (
    <button
      type="button"
      className="hud relative min-h-14 w-72 max-w-full touch-none select-none overflow-hidden border-2 border-pink px-6 py-3 text-base font-bold text-white shadow-[0_0_24px_rgba(255,46,136,0.45)] [clip-path:polygon(10px_0,100%_0,calc(100%-10px)_100%,0_100%)]"
      onPointerDown={begin}
      onPointerUp={end}
      onPointerLeave={end}
      onPointerCancel={end}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && !done.current) {
          e.preventDefault();
          done.current = true;
          setP(1);
          onDone();
        }
      }}
    >
      <span className="absolute inset-y-0 left-0 bg-pink" style={{ width: `${p * 100}%` }} aria-hidden />
      <span className="relative">{label}</span>
    </button>
  );
}

/* ---------- Chapter label at the top of each scene ---------- */
export function ChapterTag({ n, title }: { n: number; title: string }) {
  return (
    <div className="hud flex items-center gap-3 text-xs text-teal sm:text-sm">
      <span className="bg-teal px-2 py-0.5 font-bold text-night">CH {String(n).padStart(2, "0")}</span>
      <span className="neon-teal">{title}</span>
    </div>
  );
}

/* ---------- Slam-in animation for big titles ---------- */
export function Slam({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 2.4, filter: "blur(8px)" }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1, filter: "blur(0px)" }}
      transition={reduce ? { duration: 0.4, delay } : { type: "spring", stiffness: 380, damping: 22, delay }}
    >
      {children}
    </motion.div>
  );
}

/* ---------- Fade-up for body text ---------- */
export function Rise({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* ---------- Turns **bold** in content text into highlighted numbers ---------- */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <strong key={i} className="font-bold text-gold">
            {p}
          </strong>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </>
  );
}
