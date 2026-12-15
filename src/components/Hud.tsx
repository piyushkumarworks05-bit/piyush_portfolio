import { useGame } from "../game";

export type Chapter = { id: string; title: string };

/* Letterbox bars that double as the game HUD */
export function TopBar({ index, chapters, onSkip }: { index: number; chapters: Chapter[]; onSkip: () => void }) {
  const { cash, soundOn, toggleSound, musicMissing } = useGame();
  const stars = Math.round((index / (chapters.length - 1)) * 5);
  return (
    <header className="relative z-40 flex h-14 shrink-0 items-center justify-between gap-2 bg-black px-3 sm:h-16 sm:px-6">
      <div className="hud flex items-center gap-3 text-xs">
        <span className="hidden text-cream/60 sm:inline">PK</span>
        <span className="font-bold text-gold tabular-nums" aria-label={`Cash collected: ${cash} dollars`}>
          ${cash.toLocaleString("en-US").padStart(6, "0")}
        </span>
      </div>

      <div className="flex items-center gap-0.5" aria-label={`Wanted level ${stars} of 5`} title="Wanted level">
        {Array.from({ length: 5 }, (_, k) => (
          <span key={k} className={`text-sm sm:text-lg ${k < stars ? "text-gold drop-shadow-[0_0_6px_#ffd166]" : "text-white/20"}`} aria-hidden>
            ★
          </span>
        ))}
      </div>

      <div className="flex items-center gap-1 sm:gap-3">
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={soundOn}
          className="hud flex min-h-11 items-center gap-1.5 px-2 text-xs text-cream hover:text-teal"
          title={musicMissing && soundOn ? "Sound effects on (no music track added yet)" : undefined}
        >
          <span aria-hidden>{soundOn ? "🔊" : "🔇"}</span>
          <span className="hidden sm:inline">{soundOn ? "Sound on" : "Sound off"}</span>
        </button>
        <button type="button" onClick={onSkip} className="hud min-h-11 px-2 text-xs font-bold text-pink hover:text-hot">
          ⏭ <span className="hidden sm:inline">Skip the movie</span>
          <span className="sm:hidden">Résumé</span>
        </button>
      </div>
    </header>
  );
}

export function BottomBar({
  index,
  chapters,
  go,
}: {
  index: number;
  chapters: Chapter[];
  go: (i: number) => void;
}) {
  const { sfx } = useGame();
  return (
    <nav aria-label="Chapters" className="relative z-40 flex h-16 shrink-0 items-center gap-2 bg-black px-2 sm:h-[4.5rem] sm:gap-4 sm:px-6">
      <button
        type="button"
        onClick={() => go(index - 1)}
        disabled={index === 0}
        aria-label="Previous chapter"
        className="hud h-11 w-11 shrink-0 text-lg text-cream disabled:opacity-25 hover:text-teal"
      >
        ◂
      </button>

      <ol className="flex flex-1 items-stretch gap-1">
        {chapters.map((c, k) => (
          <li key={c.id} className="flex-1">
            <button
              type="button"
              onClick={() => go(k)}
              onMouseEnter={() => sfx("whoosh")}
              aria-current={k === index ? "step" : undefined}
              aria-label={`Chapter ${k + 1}: ${c.title}`}
              className="group flex w-full flex-col gap-1 py-2"
            >
              <span className={`h-1.5 w-full transition-colors ${k === index ? "bg-pink shadow-[0_0_10px_#ff2e88]" : k < index ? "bg-teal" : "bg-white/20 group-hover:bg-white/50"}`} />
              <span
                className={`hud hidden truncate text-left text-[10px] lg:block ${k === index ? "text-pink" : "text-cream/50 group-hover:text-cream"}`}
              >
                {c.title}
              </span>
            </button>
          </li>
        ))}
      </ol>

      <button
        type="button"
        onClick={() => go(index + 1)}
        disabled={index === chapters.length - 1}
        aria-label="Next chapter"
        className="hud flex h-11 shrink-0 items-center gap-1 bg-pink px-3 text-xs font-bold text-white disabled:opacity-25 hover:bg-hot sm:px-4"
      >
        Next <span aria-hidden>▸</span>
      </button>
    </nav>
  );
}
