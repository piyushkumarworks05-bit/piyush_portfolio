import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, useReducedMotion } from "framer-motion";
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
import { filmShots, timeline } from "../data/film";
import { useGame } from "../game";
import { MissionModal } from "../components/scenes/DriftCity";
import { Rich } from "../components/ui/kit";
import { startFilm, type Manifest, type Tracks } from "./engine";
import "./film.css";

/* Full-screen trailer card graphic (drawn under that beat's text) */
function Card({ id, kind }: { id: string; kind: "black" | "sunset" | "dark" | "drift" | "siren" | "range" }) {
  return (
    <div data-ov data-shot={id} data-a={0} data-b={1} className={`ov card card-${kind}`} aria-hidden>
      {kind === "sunset" && <i className="card-sun" />}
      {kind === "range" && <i className="card-rings" />}
      {kind === "siren" && <i className="card-strobe" />}
      {kind === "drift" && <i className="card-lines" />}
    </div>
  );
}

/* Text pinned onto a tracked billboard / screen in the footage */
export function Surf({ shot, surf, a, b, hold, w = 1200, children, className = "" }: {
  shot: string; surf: string; a: number; b: number; hold?: boolean; w?: number; children: ReactNode; className?: string;
}) {
  return (
    <div data-ov data-shot={shot} data-surf={surf} data-a={a} data-b={b} data-hold={hold ? "" : undefined} className={`surf led ${className}`} style={{ width: w, height: w / 2 }}>
      <div className="led-bg" aria-hidden />
      <div className="led-in">{children}</div>
    </div>
  );
}

/* Text on the screen itself, over the footage */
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
function Chap({ n, title }: { n: string; title: string }) {
  return (
    <div className="chap rv">
      <span className="chap-num" aria-hidden>{n}</span>
      <h2 className="title-slam chrome ov-chap slam" style={S(1)}>{title}</h2>
    </div>
  );
}

const S = (k: number) => ({ "--d": `${k * 0.08}s` }) as CSSProperties;

export default function FilmMode({ manifest, tracks, onResume }: { manifest: Manifest; tracks: Tracks; onResume: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const spacer = useRef<HTMLDivElement>(null);
  const engine = useRef<ReturnType<typeof startFilm> | null>(null);
  const [loaded, setLoaded] = useState(0);
  const [ready, setReady] = useState(false);
  const [chapter, setChapter] = useState("");
  const [progress, setProgress] = useState(0);
  const [mission, setMission] = useState<Mission | null>(null);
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
    const e = startFilm({
      canvas: canvas.current!,
      root: root.current!,
      spacer: spacer.current!,
      manifest,
      tracks,
      timeline,
      reduced,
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
      document.documentElement.classList.remove("film-on");
    };
  }, [manifest, tracks, reduced]);

  const chapters: [string, string][] = [];
  for (const b of timeline) if (b.chapter && !chapters.some(([c]) => c === b.chapter)) chapters.push([b.chapter, b.id]);

  return (
    <div className="film" ref={root}>
      <canvas ref={canvas} className="film-canvas" aria-hidden />
      <div className="film-vignette" aria-hidden />
      <div className="film-grain" aria-hidden />
      {cut > 0 && <div key={cut} className="cut-flash" aria-hidden />}
      <div className="letterbox" aria-hidden />

      {/* ================= COLD OPEN ================= */}
      <Card id="c_open" kind="black" />
      <Screen shot="c_open" a={0.04} b={0.46} className="ov-center">
        <p className="hud ov-credit rv">A {profile.name} production</p>
      </Screen>
      <Screen shot="c_open" a={0.58} b={0.96} className="ov-center">
        <p className="hud ov-credit rv">In association with Claude, coffee &amp; one very messy Excel sheet</p>
      </Screen>
      <Screen shot="c_open" a={0} b={0.3} className="ov-cue">
        <div className="scroll-cue hud" aria-hidden>
          Scroll to play <i />
        </div>
      </Screen>

      {/* ================= 02 DRONE EXIT: the name ================= */}
      <Screen shot="s02_exit" a={0.06} b={1} hold className="ov-intro">
        <p className="ov-kick rv">Starring</p>
        <h1 className="title-slam sunset-text ov-name slam rv" style={S(1)}>
          {profile.firstName}
          <br />
          {profile.lastName}
        </h1>
        <p className="hud ov-role rv" style={S(3)}>{profile.role}</p>
      </Screen>

      {/* ================= LOCATION CARD ================= */}
      <Card id="c_city" kind="sunset" />
      <Screen shot="c_city" a={0.04} b={0.44} className="ov-center">
        <p className="hud ov-kick rv">Welcome to</p>
        <h2 className="title-slam ov-city slam rv" style={S(1)}>Sin City</h2>
        <p className="hud ov-small rv" style={S(3)}>Population: one builder · Real address: Bangalore</p>
      </Screen>
      <Screen shot="c_city" a={0.54} b={1} className="ov-center">
        <p className="title-slam ov-quote slam rv">&ldquo;{profile.hook}&rdquo;</p>
      </Screen>

      {/* ================= 03 THE WALK: lyric captions ================= */}
      <Screen shot="s03_walk" a={0.02} b={0.28} className="ov-lyric">
        <p className="ov-body rv">{profile.oneLine}</p>
      </Screen>
      {about.quote.split(". ").map((line, i, arr) => (
        <Screen key={line} shot="s03_walk" a={0.36 + i * 0.22} b={i === arr.length - 1 ? 1 : 0.36 + i * 0.22 + 0.16} hold={i === arr.length - 1} className="ov-lyric">
          <p className={`title-slam ov-hit slam rv ${i === arr.length - 1 ? "sunset-text" : "text-cream"}`}>{line.replace(/\.$/, "")}.</p>
        </Screen>
      ))}

      {/* ================= ORIGIN CARD: why I build ================= */}
      <Card id="c_origin" kind="dark" />
      {about.stories.map((st, i) => (
        <Screen key={st.label} shot="c_origin" a={0.03 + i * 0.22} b={0.03 + i * 0.22 + 0.165} className="ov-center">
          <p className="hud ov-kick rv">Exhibit {String(i + 1).padStart(2, "0")}</p>
          <p className="ov-story rv" style={S(1)}>{st.text}</p>
        </Screen>
      ))}
      <Screen shot="c_origin" a={0.7} b={1} className="ov-center">
        <p className="title-slam neon-pink ov-quote slam rv">{about.punchline}</p>
        <p className="ov-small-body rv" style={S(3)}>{about.closing}</p>
      </Screen>

      {/* ================= 04 SIDE PROFILE: the record ================= */}
      {filmStats.map(([n, l], i) => (
        <Screen key={l} shot="s04_profile" a={0.04 + i * 0.19} b={i === filmStats.length - 1 ? 1 : 0.04 + i * 0.19 + 0.135} hold={i === filmStats.length - 1} className="ov-stat">
          <b className="title-slam sunset-text slam rv">{n}</b>
          <span className="hud rv" style={S(1)}>{l}</span>
        </Screen>
      ))}

      {/* ================= DRIFT: the missions ================= */}
      {!have.has("k_drift") && <Card id="k_drift" kind="drift" />}
      <Screen shot="k_drift" a={0} b={0.1} className="ov-center">
        <Chap n="01" title="The missions" />
      </Screen>
      {missions.map((m, i) => {
        const step = 0.88 / missions.length;
        const a = 0.12 + i * step;
        return (
          <Screen key={m.id} shot="k_drift" a={a} b={i === missions.length - 1 ? 1 : a + step - 0.035} hold={i === missions.length - 1} className="ov-panel">
            <div className="panel">
              <p className="led-kick rv">● Mission {m.number} / 0{missions.length} <em>{m.status}</em></p>
              <h3 className="led-title rv" style={S(1)}>{m.name}</h3>
              <p className="led-big small rv" style={S(2)}>&ldquo;{m.tagline}&rdquo;</p>
              <p className="led-copy rv" style={S(3)}><b>Built:</b> {m.built}</p>
              <div className="led-actions rv" style={S(4)}>
                <button type="button" onClick={() => setMission(m)}>Case study</button>
                {m.url && <a href={m.url} target="_blank" rel="noopener noreferrer">▶ {m.linkLabel}</a>}
              </div>
            </div>
          </Screen>
        );
      })}

      {/* ================= POLICE CHASE: wanted + skills ================= */}
      {!have.has("k_chase") && <Card id="k_chase" kind="siren" />}
      <Screen shot="k_chase" a={0.02} b={0.32} className="ov-center">
        <p className="wanted rv" aria-label="Wanted level 5">★★★★★</p>
        <Chap n="02" title="Wanted" />
        <p className="hud ov-small rv" style={S(2)}>by every team that ships</p>
      </Screen>
      <Screen shot="k_chase" a={0.38} b={1} hold className="ov-panel">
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

      {/* ================= 05 TO THE CAR: side quests ================= */}
      <Screen shot="s05_rear" a={0.04} b={1} hold className="ov-panel">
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

      {/* ================= TARGET RANGE: the playbook ================= */}
      {!have.has("k_range") && <Card id="k_range" kind="range" />}
      <Screen shot="k_range" a={0} b={0.12} className="ov-center">
        <Chap n="03" title="The playbook" />
        <p className="hud ov-small rv" style={S(2)}>{playbook.quote}</p>
      </Screen>
      {playbook.steps.map((st, i) => (
        <Screen key={st.step} shot="k_range" a={0.14 + i * 0.143} b={i === playbook.steps.length - 1 ? 1 : 0.14 + i * 0.143 + 0.103} hold={i === playbook.steps.length - 1} className="ov-step">
          <span className="hud rv">✕ {st.target}</span>
          <b className="title-slam sunset-text slam rv" style={S(1)}>{String(i + 1).padStart(2, "0")} {st.step}</b>
          <p className="rv" style={S(2)}>{st.detail}</p>
        </Screen>
      ))}

      {/* ================= 06 THE PHONE CALL: experience ================= */}
      <Screen shot="s06_call" a={0} b={0.12} className="ov-lyric">
        <p className="hud ov-kick rv">📞 Incoming call</p>
        <Chap n="04" title={experience.heading} />
      </Screen>
      {experience.jobs.map((j, i) => (
        <Screen key={j.company} shot="s06_call" a={0.16 + i * 0.29} b={0.16 + i * 0.29 + 0.25} className="ov-panel">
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
      ))}
      <Screen shot="s06_call" a={0.76} b={1} hold className="ov-panel">
        <div className="panel">
          <p className="led-kick rv">● Education</p>
          <h3 className="led-title sm rv" style={S(1)}>{education.school}</h3>
          <p className="led-sub rv" style={S(2)}>{education.degree} · {education.dates}</p>
        </div>
      </Screen>

      {/* ================= LOOK BACK ================= */}
      {!have.has("k_lookback") && <Card id="k_lookback" kind="dark" />}
      <Screen shot="k_lookback" a={0.03} b={0.44} className="ov-center">
        <p className="title-slam ov-quote text-cream slam rv">Never look back.</p>
        <p className="hud ov-small rv" style={S(2)}>(OK. Once.)</p>
      </Screen>
      <Screen shot="k_lookback" a={0.56} b={1} className="ov-center">
        <p className="ov-story rv">{experience.caption}</p>
      </Screen>

      {/* ================= 08 THE DEPARTURE: the end + credits ================= */}
      <Screen shot="s08_depart" a={0.04} b={0.31} className="ov-lyric">
        <h2 className="title-slam sunset-text ov-end slam rv">The End</h2>
      </Screen>
      <Screen shot="s08_depart" a={0.38} b={1} className="ov-credits">
        {credits.map((c, i) => (
          <div key={c.role} className="rv" style={S(i)}>
            <p className="hud">{c.role}</p>
            <p className="title-slam">{c.name}</p>
          </div>
        ))}
      </Screen>

      {/* ================= POST-CREDITS: contact ================= */}
      <Card id="c_final" kind="sunset" />
      <Screen shot="c_final" a={0.04} b={1} hold className="ov-center ov-contact">
        <p className="hud ov-kick rv">05 · Post-credits scene</p>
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

      {/* ================= HUD ================= */}
      <header className="film-hud">
        <button type="button" className="hud-brand" onClick={() => scrollTo({ top: 0, behavior: "smooth" })}>
          {profile.name}
        </button>
        <span className="hud hud-chapter">{chapter}</span>
        <div className="hud-right">
          <button type="button" className="hud" onClick={toggleSound} aria-pressed={soundOn}>
            {soundOn ? "🔊" : "🔇"}
          </button>
          <a className="hud" href={`mailto:${profile.email}`}>Hire me</a>
          <button type="button" className="hud pink" onClick={onResume}>⏭ Résumé</button>
        </div>
      </header>
      <nav className="film-progress" aria-label="Chapters">
        <i style={{ transform: `scaleY(${progress})` }} />
        {chapters.map(([c, id]) => (
          <button key={c} type="button" onClick={() => engine.current?.jumpTo(id)} aria-label={`Jump to ${c}`} title={c} />
        ))}
      </nav>
      {!ready && (
        <div className="film-loader">
          <p className="hud ov-kick">{profile.name}</p>
          <p className="title-slam sunset-text text-6xl sm:text-8xl">Trailer</p>
          <div className="ld-bar"><i style={{ transform: `scaleX(${loaded})` }} /></div>
          <p className="hud text-xs text-cream/60">Loading the city · {Math.round(loaded * 100)}%</p>
        </div>
      )}

      <div ref={spacer} className="film-spacer" />
      <AnimatePresence>{mission && <MissionModal m={mission} onClose={() => setMission(null)} />}</AnimatePresence>
    </div>
  );
}
