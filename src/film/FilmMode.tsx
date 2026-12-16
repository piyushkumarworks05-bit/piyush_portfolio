import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, useReducedMotion } from "framer-motion";
import Lenis from "lenis";
import {
  about,
  contact,
  credits,
  education,
  experience,
  filmStats,
  missions,
  playbook,
  profile,
  sideQuests,
  skills,
  type Mission,
} from "../data/content";
import { filmShots, navChapters, timeline } from "../data/film";
import { useGame } from "../game";
import { MissionModal } from "../components/scenes/DriftCity";
import { Rich } from "../components/ui/kit";
import { startFilm, type Manifest, type Tracks } from "./engine";
import "./film.css";

type CardKind = "black" | "sunset" | "dark" | "drift" | "siren" | "range";

/* Full-screen trailer card graphic (drawn under that beat's text) */
function Card({ id, kind }: { id: string; kind: CardKind }) {
  return (
    <div data-ov data-shot={id} data-a={0} data-b={1} className={`ov card card-${kind}`} aria-hidden>
      {kind === "sunset" && <i className="card-sun" />}
      {kind === "range" && <i className="card-rings" />}
      {kind === "siren" && <i className="card-strobe" />}
      {kind === "drift" && <i className="card-lines" />}
    </div>
  );
}

/* Text over the footage, visible from a to b (fractions of that beat's scroll) */
function Screen({ shot, a, b, hold, children, className = "" }: {
  shot: string; a: number; b: number; hold?: boolean; children: ReactNode; className?: string;
}) {
  return (
    <section data-ov data-shot={shot} data-a={a} data-b={b} data-hold={hold ? "" : undefined} className={`ov ${className}`}>
      {children}
    </section>
  );
}

/* Numbered chapter slam: a huge outlined number behind the title */
function Chap({ n, title, kicker }: { n: string; title: string; kicker?: string }) {
  return (
    <div className="chap rv">
      <span className="chap-num" aria-hidden>{n}</span>
      <div className="chap-text">
        {kicker && <p className="hud ov-kick">{kicker}</p>}
        <h2 className="title-slam chrome ov-chap slam">{title}</h2>
      </div>
    </div>
  );
}

const S = (k: number) => ({ "--d": `${k * 0.05}s` }) as CSSProperties;
const vhOf = (id: string) => filmShots[id]?.vh ?? 200;

/* split one beat into n back-to-back windows, leaving a short gap between them so the
   outgoing text has left before the next arrives; the last one stays to the end */
function split(id: string, n: number, from = 0, to = 1): { a: number; b: number; last: boolean }[] {
  const gap = 12 / vhOf(id);
  const step = (to - from) / n;
  return Array.from({ length: n }, (_, i) => ({
    a: from + i * step,
    b: i === n - 1 ? to : from + (i + 1) * step - gap,
    last: i === n - 1,
  }));
}

const pad2 = (i: number) => String(i).padStart(2, "0");

export default function FilmMode({ manifest, tracks, onResume }: { manifest: Manifest; tracks: Tracks; onResume: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const spacer = useRef<HTMLDivElement>(null);
  const engine = useRef<ReturnType<typeof startFilm> | null>(null);
  const [loaded, setLoaded] = useState(0);
  const [ready, setReady] = useState(false);
  const [chapter, setChapter] = useState("Intro");
  const [progress, setProgress] = useState(0);
  const [mission, setMission] = useState<Mission | null>(null);
  const [menu, setMenu] = useState(false);
  const [cut, setCut] = useState(0);
  const lastShot = useRef("");
  const reduced = !!useReducedMotion();
  const { soundOn, toggleSound } = useGame();
  const have = new Set(manifest.shots.map((s) => s.id));

  useEffect(() => {
    document.documentElement.classList.add("film-on");
    scrollTo(0, 0);
    // beats with no footage are full-screen cards: their text uses the whole width
    root.current!.querySelectorAll<HTMLElement>("[data-ov]").forEach((el) => {
      el.classList.toggle("full", !manifest.shots.some((m) => m.id === el.dataset.shot));
    });

    // Lenis: buttery, fast smooth scrolling (off for people who prefer reduced motion)
    const lenis = reduced ? null : new Lenis({ lerp: 0.14, wheelMultiplier: 1.2, touchMultiplier: 1.4, smoothWheel: true });
    let raf = 0;
    const loop = (t: number) => {
      lenis?.raf(t);
      raf = requestAnimationFrame(loop);
    };
    if (lenis) raf = requestAnimationFrame(loop);

    const e = startFilm({
      canvas: canvas.current!,
      root: root.current!,
      spacer: spacer.current!,
      manifest,
      tracks,
      timeline,
      reduced,
      direct: !!lenis,
      scrollTo: lenis ? (y) => lenis.scrollTo(y, { duration: 1.4 }) : undefined,
      onProgress: ({ loaded, ready }) => {
        setLoaded(loaded);
        if (ready) setReady(true);
      },
      onPosition: ({ shot, pos, total }) => {
        if (shot !== lastShot.current) {
          if (lastShot.current && !reduced) setCut((c) => c + 1);
          lastShot.current = shot;
        }
        setChapter(filmShots[shot]?.chapter ?? "");
        setProgress(Math.min(1, pos / total));
      },
    });
    engine.current = e;
    return () => {
      e.stop();
      cancelAnimationFrame(raf);
      lenis?.destroy();
      document.documentElement.classList.remove("film-on");
    };
  }, [manifest, tracks, reduced]);

  const go = (c: string) => {
    setMenu(false);
    const b = timeline.find((x) => x.chapter === c);
    if (b) engine.current?.jumpTo(b.id);
  };

  return (
    <div className="film" ref={root}>
      <canvas ref={canvas} className="film-canvas" aria-hidden />
      <div className="film-vignette" aria-hidden />
      <div className="film-grain" aria-hidden />
      {cut > 0 && <div key={cut} className="cut-flash" aria-hidden />}
      <div className="letterbox" aria-hidden />

      {/* ================= COLD OPEN ================= */}
      <Card id="c_open" kind="black" />
      <Screen shot="c_open" a={0} b={0.9} className="ov-center">
        <p className="hud ov-credit rv">A {profile.name} production</p>
        <div className="scroll-cue hud" aria-hidden>
          Scroll to play <i />
        </div>
      </Screen>

      {/* ================= SUNSET SKYLINE: the city ================= */}
      <Screen shot="v_skyline" a={0} b={1} className="ov-center">
        <p className="hud ov-kick rv">Welcome to</p>
        <h2 className="title-slam ov-city slam rv" style={S(1)}>Sin City</h2>
        <p className="hud ov-small rv" style={S(3)}>Population: one builder · Real address: Bangalore</p>
      </Screen>

      {/* ================= LIGHT TRAILS: the name ================= */}
      <Screen shot="v_lights" a={0} b={1} className="ov-center">
        <p className="ov-kick rv">Starring</p>
        <h1 className="title-slam sunset-text ov-name slam rv" style={S(1)}>
          {profile.firstName} {profile.lastName}
        </h1>
      </Screen>

      {/* ================= GARAGE WALK: who ================= */}
      <Screen shot="v_garage" a={0} b={1} className="ov-lyric">
        <p className="hud ov-role rv">{profile.role}</p>
        <p className="ov-body rv" style={S(1)}>{profile.oneLine}</p>
      </Screen>

      {/* ================= THE BAG: the numbers ================= */}
      {split("v_bag", filmStats.length).map(({ a, b, last }, i) => (
        <Screen key={filmStats[i][1]} shot="v_bag" a={a} b={b} hold={last} className="ov-stat">
          <b className="title-slam sunset-text slam rv">{filmStats[i][0]}</b>
          <span className="hud rv" style={S(1)}>{filmStats[i][1]}</span>
        </Screen>
      ))}

      {/* ================= THE KEY: engineer / analyst / builder ================= */}
      {about.quote.split(". ").map((line, i, arr) => {
        const w = split("v_key", arr.length)[i];
        return (
          <Screen key={line} shot="v_key" a={w.a} b={w.b} hold={w.last} className="ov-lyric">
            <p className={`title-slam ov-hit slam rv ${w.last ? "sunset-text" : "text-cream"}`}>{line.replace(/\.$/, "")}.</p>
          </Screen>
        );
      })}

      {/* ================= DRIVING OUT: the hook ================= */}
      <Screen shot="v_out" a={0} b={1} className="ov-center">
        <p className="title-slam ov-quote slam rv">&ldquo;{profile.hook}&rdquo;</p>
      </Screen>

      {/* ================= 01 ORIGIN ================= */}
      <Screen shot="s02_exit" a={0} b={1} className="ov-lyric">
        <Chap n="01" title="Origin story" kicker="Why I build" />
      </Screen>
      {split("s03_walk", about.stories.length).map(({ a, b, last }, i) => (
        <Screen key={about.stories[i].label} shot="s03_walk" a={a} b={b} hold={last} className="ov-lyric">
          <p className="hud ov-kick rv">Exhibit {pad2(i + 1)}</p>
          <p className="ov-story rv" style={S(1)}>{about.stories[i].text}</p>
        </Screen>
      ))}
      <Screen shot="s04_profile" a={0} b={1} className="ov-lyric">
        <p className="title-slam neon-pink ov-quote slam rv">{about.punchline}</p>
        <p className="ov-small-body rv" style={S(2)}>{about.closing}</p>
      </Screen>

      {/* ================= 02 MISSIONS ================= */}
      {!have.has("k_drift") && <Card id="k_drift" kind="drift" />}
      {[null, ...missions].map((m, i, arr) => {
        const w = split("k_drift", arr.length)[i];
        return m ? (
          <Screen key={m.id} shot="k_drift" a={w.a} b={w.b} hold={w.last} className="ov-panel">
            <div className="panel">
              <p className="led-kick rv">● Mission {m.number} / {pad2(missions.length)} <em>{m.status}</em></p>
              <h3 className="led-title rv" style={S(1)}>{m.name}</h3>
              <p className="led-big small rv" style={S(2)}>&ldquo;{m.tagline}&rdquo;</p>
              <p className="led-copy rv" style={S(3)}><b>Built:</b> {m.built}</p>
              <div className="led-actions rv" style={S(4)}>
                <button type="button" onClick={() => setMission(m)}>Case study</button>
                {m.url && <a href={m.url} target="_blank" rel="noopener noreferrer">▶ {m.linkLabel}</a>}
              </div>
            </div>
          </Screen>
        ) : (
          <Screen key="missions-title" shot="k_drift" a={w.a} b={w.b} className="ov-center">
            <Chap n="02" title="The missions" kicker={`${missions.length} products · shipped with AI`} />
          </Screen>
        );
      })}
      <Screen shot="s05_rear" a={0} b={1} className="ov-panel">
        <div className="panel">
          <p className="led-kick rv">● Side quests</p>
          {sideQuests.map((q, k) => (
            <div key={q.id} className="rv quest" style={S(k + 1)}>
              <h3 className="led-title sm">{q.name}</h3>
              <p className="led-copy">&ldquo;{q.tagline}&rdquo; {q.detail}</p>
              <div className="led-actions">
                {q.url ? <a href={q.url} target="_blank" rel="noopener noreferrer">▶ {q.linkLabel}</a> : <span>{q.linkLabel}</span>}
              </div>
            </div>
          ))}
        </div>
      </Screen>

      {/* ================= 03 ARSENAL (police chase) ================= */}
      {!have.has("k_chase") && <Card id="k_chase" kind="siren" />}
      <Screen shot="k_chase" a={0} b={0.3} className="ov-lyric">
        <p className="wanted rv" aria-label="Wanted level 5">★★★★★</p>
        <Chap n="03" title="Wanted" kicker="by every team that ships" />
      </Screen>
      <Screen shot="k_chase" a={0.3 + 12 / vhOf("k_chase")} b={1} hold className="ov-panel">
        <div className="panel wide">
          <p className="led-kick rv">● The arsenal</p>
          <p className="led-big small rv" style={S(1)}>&ldquo;{skills.quote}&rdquo;</p>
          <div className="skill-grid">
            {skills.categories.map((c, i) => (
              <div key={c.name} className="rv" style={S(i + 2)}>
                <b>{c.name}</b>
                <span>{c.items}</span>
              </div>
            ))}
          </div>
        </div>
      </Screen>

      {/* ================= 04 PLAYBOOK (target range) ================= */}
      {!have.has("k_range") && <Card id="k_range" kind="range" />}
      {[null, ...playbook.steps].map((st, i, arr) => {
        const w = split("k_range", arr.length)[i];
        return st ? (
          <Screen key={st.step} shot="k_range" a={w.a} b={w.b} hold={w.last} className="ov-step">
            <span className="hud rv">✕ {st.target}</span>
            <b className="title-slam sunset-text slam rv" style={S(1)}>{pad2(i)} {st.step}</b>
            <p className="rv" style={S(2)}>{st.detail}</p>
          </Screen>
        ) : (
          <Screen key="playbook-title" shot="k_range" a={w.a} b={w.b} className="ov-center">
            <Chap n="04" title="The playbook" kicker={playbook.quote} />
          </Screen>
        );
      })}

      {/* ================= 05 EXPERIENCE (the phone call) ================= */}
      {[null, ...experience.jobs, "edu" as const].map((j, i, arr) => {
        const w = split("s06_call", arr.length)[i];
        if (j === null)
          return (
            <Screen key="exp-title" shot="s06_call" a={w.a} b={w.b} className="ov-lyric">
              <Chap n="05" title="Previously" kicker="📞 Incoming call · in the real world" />
            </Screen>
          );
        if (j === "edu")
          return (
            <Screen key="edu" shot="s06_call" a={w.a} b={w.b} hold className="ov-panel">
              <div className="panel">
                <p className="led-kick rv">● Education</p>
                <h3 className="led-title sm rv" style={S(1)}>{education.school}</h3>
                <p className="led-sub rv" style={S(2)}>{education.degree} · {education.dates}</p>
              </div>
            </Screen>
          );
        return (
          <Screen key={j.company} shot="s06_call" a={w.a} b={w.b} className="ov-panel">
            <div className="panel">
              <p className="led-kick rv">● {j.dates} · {j.place}</p>
              <h3 className="led-title sm rv" style={S(1)}>{j.company}</h3>
              <p className="led-sub rv" style={S(2)}>{j.title}</p>
              <ul className="led-points">
                {j.points.map((pt, k) => (
                  <li key={pt} className="rv" style={S(k + 3)}><Rich text={pt} /></li>
                ))}
              </ul>
            </div>
          </Screen>
        );
      })}
      <Screen shot="k_lookback" a={0} b={1} className="ov-lyric">
        <p className="title-slam ov-quote text-cream slam rv">Never look back.</p>
        <p className="ov-small-body rv" style={S(2)}>{experience.caption}</p>
      </Screen>

      {/* ================= 06 CONTACT ================= */}
      <Screen shot="s08_depart" a={0} b={0.3} className="ov-lyric">
        <h2 className="title-slam sunset-text ov-end slam rv">The End</h2>
      </Screen>
      <Screen shot="s08_depart" a={0.3 + 12 / vhOf("s08_depart")} b={1} className="ov-credits">
        {credits.map((c, i) => (
          <div key={c.role} className="rv" style={S(i)}>
            <p className="hud">{c.role}</p>
            <p className="title-slam">{c.name}</p>
          </div>
        ))}
      </Screen>
      <Card id="c_final" kind="sunset" />
      <Screen shot="c_final" a={0} b={1} hold className="ov-center ov-contact">
        <p className="hud ov-kick rv">06 · Post-credits scene</p>
        <h2 className="title-slam ov-quote slam rv" style={S(1)}>{contact.heading}</h2>
        <p className="ov-small-body rv" style={S(2)}>{contact.text}</p>
        <div className="led-actions big rv" style={S(3)}>
          <a href={`mailto:${profile.email}`}>Email me</a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href={profile.resume}>Résumé</a>
        </div>
        <p className="hud ov-small rv" style={S(4)}>{profile.lookingFor}</p>
        <p className="title-slam sunset-text ov-coming rv" style={S(5)}>Coming soon to your team</p>
      </Screen>

      {/* ================= NAVIGATION ================= */}
      <header className={`nav ${menu ? "open" : ""}`}>
        <div className="nav-bar">
          <button type="button" className="nav-brand" onClick={() => go("Intro")} aria-label="Back to the start">
            <span className="nav-mark" aria-hidden>PK</span>
            <span className="nav-name">{profile.name}</span>
          </button>
          <nav className="nav-links" aria-label="Chapters">
            {navChapters.map((c, i) => (
              <button key={c} type="button" onClick={() => go(c)} aria-current={chapter === c ? "true" : undefined}>
                <i>{pad2(i + 1)}</i>
                {c}
              </button>
            ))}
          </nav>
          <div className="nav-right">
            <button type="button" className="nav-icon" onClick={toggleSound} aria-pressed={soundOn} aria-label={soundOn ? "Sound on" : "Sound off"}>
              {soundOn ? "🔊" : "🔇"}
            </button>
            <button type="button" className="nav-ghost" onClick={onResume}>Résumé</button>
            <a className="nav-cta" href={`mailto:${profile.email}`}>Hire me</a>
            <button type="button" className="nav-menu" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-label="Menu">
              <span /><span />
            </button>
          </div>
        </div>
        <div className="nav-progress" aria-hidden><i style={{ transform: `scaleX(${progress})` }} /></div>
        <div className="nav-sheet" hidden={!menu}>
          {navChapters.map((c, i) => (
            <button key={c} type="button" onClick={() => go(c)} aria-current={chapter === c ? "true" : undefined}>
              <i>{pad2(i + 1)}</i>
              {c}
            </button>
          ))}
          <div className="nav-sheet-foot">
            <a className="nav-cta" href={`mailto:${profile.email}`}>Hire me</a>
            <button type="button" className="nav-ghost" onClick={onResume}>Full résumé</button>
          </div>
        </div>
      </header>

      {!ready && (
        <div className="film-loader">
          <p className="hud ov-kick">{profile.name}</p>
          <p className="title-slam sunset-text text-6xl sm:text-8xl">Sin City</p>
          <div className="ld-bar"><i style={{ transform: `scaleX(${loaded})` }} /></div>
          <p className="hud text-xs text-cream/60">Loading the city · {Math.round(loaded * 100)}%</p>
        </div>
      )}

      <div ref={spacer} className="film-spacer" />
      <AnimatePresence>{mission && <MissionModal m={mission} onClose={() => setMission(null)} />}</AnimatePresence>
    </div>
  );
}
