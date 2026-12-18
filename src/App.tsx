import { useCallback, useEffect, useState, type ComponentType } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { GameProvider, useGame } from "./game";
import Trailer from "./film/Trailer";
import { Boot, Loading } from "./components/Intro";
import { BottomBar, TopBar, type Chapter } from "./components/Hud";
import ResumeMode from "./components/ResumeMode";
import MovingOut from "./components/scenes/MovingOut";
import TheBag from "./components/scenes/TheBag";
import DriftCity from "./components/scenes/DriftCity";
import TheChase from "./components/scenes/TheChase";
import Showdown from "./components/scenes/Showdown";
import RearView from "./components/scenes/RearView";
import TheEnd from "./components/scenes/TheEnd";
import PostCredits from "./components/scenes/PostCredits";
import FilmMode from "./film/FilmMode";
import { loadFilm, type Manifest, type Tracks } from "./film/engine";

type SceneProps = { onNext: () => void; onReplay: () => void; onResume: () => void };

const SCENES: (Chapter & { C: ComponentType<SceneProps> })[] = [
  { id: "moving-out", title: "Moving Out", C: MovingOut },
  { id: "the-bag", title: "The Bag", C: TheBag },
  { id: "drift-city", title: "Drift City", C: DriftCity },
  { id: "the-chase", title: "The Chase", C: TheChase },
  { id: "showdown", title: "Showdown", C: Showdown },
  { id: "rear-view", title: "Rear-View", C: RearView },
  { id: "the-end", title: "The End", C: TheEnd },
  { id: "post-credits", title: "Post-Credits", C: PostCredits },
];

type Mode = "boot" | "loading" | "movie" | "film" | "resume";
type Film = { manifest: Manifest; tracks: Tracks } | null;
const VISITED = "pk-visited";

export default function App() {
  return (
    <GameProvider>
      <Shell />
    </GameProvider>
  );
}

function Shell() {
  const [mode, setMode] = useState<Mode>(() => (location.hash === "#resume" ? "resume" : "boot"));
  const returning = typeof localStorage !== "undefined" && localStorage.getItem(VISITED) === "1";
  // undefined = still checking; null = no footage yet (use the interactive version)
  const [film, setFilm] = useState<Film | undefined>(undefined);
  useEffect(() => {
    loadFilm().then(setFilm);
  }, []);

  useEffect(() => {
    const onHash = () => setMode(location.hash === "#resume" ? "resume" : "boot");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const toResume = useCallback(() => {
    history.replaceState(null, "", "#resume");
    setMode("resume");
    window.scrollTo(0, 0);
  }, []);
  const toMovie = useCallback(() => {
    history.replaceState(null, "", location.pathname);
    setMode(film ? "film" : "movie");
  }, [film]);
  const loaded = useCallback(() => {
    localStorage.setItem(VISITED, "1");
    setMode(film ? "film" : "movie");
  }, [film]);
  const start = () => (film || returning ? loaded() : setMode("loading"));

  return (
    <>
      {mode === "boot" && film && <Trailer onEnter={loaded} onResume={toResume} />}
      {mode === "boot" && film === null && <Boot returning={returning} onStart={start} onSkip={toResume} />}
      {mode === "film" && film && <FilmMode manifest={film.manifest} tracks={film.tracks} onResume={toResume} />}
      {mode === "loading" && <Loading onDone={loaded} />}
      {mode === "movie" && <Movie onResume={toResume} />}
      {mode === "resume" && <ResumeMode onPlay={toMovie} />}
      {mode !== "boot" && mode !== "film" && <div className="grain" aria-hidden />}
      {mode !== "boot" && mode !== "resume" && mode !== "film" && <div className="scanlines" aria-hidden />}
    </>
  );
}

function Movie({ onResume }: { onResume: () => void }) {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();
  const { sfx } = useGame();

  const go = useCallback(
    (i: number) => {
      if (i < 0 || i >= SCENES.length) return;
      sfx("whoosh");
      setIndex(i);
    },
    [sfx]
  );

  const { C, id } = SCENES[index];

  return (
    <div className="fixed inset-0 flex flex-col bg-black">
      <TopBar index={index} chapters={SCENES} onSkip={onResume} />
      <main className="relative flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.section
            key={id}
            aria-label={SCENES[index].title}
            className="absolute inset-0"
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.12, filter: "brightness(3)" }}
            animate={{ opacity: 1, scale: 1, filter: "brightness(1)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, filter: "brightness(0.2)" }}
            transition={{ duration: reduce ? 0.3 : 0.45, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <C onNext={() => go(index + 1)} onReplay={() => go(0)} onResume={onResume} />
          </motion.section>
        </AnimatePresence>
      </main>
      <BottomBar index={index} chapters={SCENES} go={go} />
    </div>
  );
}
