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
import { filmShots } from "../data/film";
import { useGame } from "../game";
import { MissionModal } from "../components/scenes/DriftCity";
import { Rich } from "../components/ui/kit";
import { startFilm, type Manifest, type Tracks } from "./engine";
import "./film.css";

/* Text pinned onto a tracked billboard / screen in the footage */
function Surf({ shot, surf, a, b, hold, w = 1200, children, className = "" }: {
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
  const reduced = !!useReducedMotion();
  const { soundOn, toggleSound } = useGame();
  const have = new Set(manifest.shots.map((s) => s.id));

  useEffect(() => {
    document.documentElement.classList.add("film-on");
    scrollTo(0, 0);
    const e = startFilm({
      canvas: canvas.current!,
      root: root.current!,
      spacer: spacer.current!,
      manifest,
      tracks,
      lengths: filmShots,
      reduced,
      onProgress: ({ loaded, ready }) => {
        setLoaded(loaded);
        if (ready) setReady(true);
      },
      onPosition: ({ shot, pos, total }) => {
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

  const chapters = [...new Map(manifest.shots.map((s) => [filmShots[s.id]?.chapter, s.id])).entries()].filter(([c]) => c);

  return (
    <div className="film" ref={root}>
      <canvas ref={canvas} className="film-canvas" aria-hidden />
      <div className="film-vignette" aria-hidden />

      {/* ================= 01 DRONE: title ================= */}
      <Screen shot="s01_drone" a={0} b={0.62} className="ov-intro">
        <p className="ov-kick rv" style={S(0)}>A {profile.name} production</p>
        <h1 className="title-slam sunset-text ov-name rv" style={S(1)}>
          {profile.firstName}
          <br />
          {profile.lastName}
        </h1>
        <p className="hud ov-role rv" style={S(3)}>{profile.role}</p>
        <div className="scroll-cue hud" aria-hidden>
          Scroll <i />
        </div>
      </Screen>
      <Screen shot="s01_drone" a={0.68} b={1} className="ov-center">
        <p className="title-slam neon-pink ov-quote rv">&ldquo;{profile.hook}&rdquo;</p>
      </Screen>

      {/* ================= 02 SUITCASE: one line per beat ================= */}
      <Screen shot="s02_suitcase" a={0.05} b={0.3} className="ov-left">
        <p className="ov-body rv">{profile.oneLine}</p>
      </Screen>
      {about.quote.split(". ").map((line, i, arr) => (
        <Screen key={line} shot="s02_suitcase" a={0.34 + i * 0.2} b={i === arr.length - 1 ? 1 : 0.34 + i * 0.2 + 0.18} className="ov-hit">
          <p className={`title-slam rv ${i === arr.length - 1 ? "sunset-text" : "text-cream"}`}>{line.replace(/\.$/, "")}.</p>
        </Screen>
      ))}

      {/* ================= 03 WALK-OUT: origin story on the facade billboard ================= */}
      <Screen shot="s03_walkout" a={0} b={0.16} className="ov-chapter">
        <h2 className="title-slam chrome rv">Origin story</h2>
        <p className="hud rv" style={S(2)}>Why I build</p>
      </Screen>
      <Surf shot="s03_walkout" surf="board" a={0.18} b={0.58}>
        <p className="led-kick rv">● Origin story</p>
        <ul className="led-list">
          {about.stories.map((s, i) => (
            <li key={s.label} className="rv" style={S(i + 1)}>
              <b>{String(i + 1).padStart(2, "0")}</b> {s.text}
            </li>
          ))}
        </ul>
      </Surf>
      <Surf shot="s03_walkout" surf="board" a={0.6} b={1} hold>
        <p className="led-big rv">{about.punchline}</p>
        <p className="led-copy rv" style={S(2)}>{about.closing}</p>
      </Surf>

      {/* ================= 04 THE BAG: stats ================= */}
      {filmStats.map(([n, l], i) => (
        <Screen key={l} shot="s04_bag" a={0.08 + i * 0.14} b={0.08 + i * 0.14 + 0.12} className="ov-stat">
          <b className="title-slam sunset-text rv">{n}</b>
          <span className="hud rv" style={S(1)}>{l}</span>
        </Screen>
      ))}
      <Screen shot="s04_bag" a={0.8} b={1} className="ov-left">
        <p className="hud ov-kick rv">Now looking for</p>
        <p className="title-slam neon-teal ov-quote rv" style={S(1)}>{profile.lookingFor}</p>
      </Screen>

      {/* ================= 05 DRIFT: skills billboard ================= */}
      <Surf shot="s05_drift" surf="board" a={0.05} b={1} hold>
        <p className="led-kick rv">● The arsenal</p>
        <p className="led-big rv" style={S(1)}>&ldquo;{skills.quote}&rdquo;</p>
        <div className="led-ticker" aria-hidden>
          <div>
            <span>{skills.categories.map((c) => c.items).join(" ✦ ")} ✦ </span>
            <span>{skills.categories.map((c) => c.items).join(" ✦ ")} ✦ </span>
          </div>
        </div>
      </Surf>

      {/* ================= 06 NEON: three storefront signs ================= */}
      {[
        ["sign1", "pink", [skills.categories[0]]],
        ["sign2", "cyan", [skills.categories[1], skills.categories[2]]],
        ["sign3", "purple", [skills.categories[3], skills.categories[4]]],
      ].map(([surf, color, cats], i) => (
        <Surf key={surf as string} shot="s06_neon" surf={surf as string} a={0.08 + i * 0.06} b={1} hold w={900} className={`neon ${color}`}>
          <p className="neon-t rv">{(cats as typeof skills.categories).map((c) => c.name).join(" + ")}</p>
          <p className="neon-l rv" style={S(2)}>{(cats as typeof skills.categories).map((c) => c.items).join(" · ")}</p>
        </Surf>
      ))}

      {/* ================= 07 CHASE: wanted + certifications ================= */}
      <Screen shot="s07_chase" a={0.04} b={0.5} className="ov-chapter">
        <p className="wanted rv" aria-label="Wanted level 5">★★★★★</p>
        <h2 className="title-slam chrome rv" style={S(1)}>Wanted</h2>
        <p className="hud rv" style={S(2)}>by every team that ships</p>
      </Screen>
      <Screen shot="s07_chase" a={0.55} b={1} className="ov-left">
        <p className="hud ov-kick rv">{skills.categories[5].name}</p>
        {skills.categories[5].items.split(" · ").map((c, i) => (
          <p key={c} className="title-slam text-cream ov-line rv" style={S(i + 1)}>{c}</p>
        ))}
      </Screen>

      {/* ================= 08 RANGE: one playbook step per shot ================= */}
      <Screen shot="s08_range" a={0} b={0.12} className="ov-chapter">
        <h2 className="title-slam chrome rv">The playbook</h2>
        <p className="hud rv" style={S(2)}>{playbook.quote}</p>
      </Screen>
      {playbook.steps.map((s, i) => (
        <Screen key={s.step} shot="s08_range" a={0.15 + i * 0.14} b={i === playbook.steps.length - 1 ? 1 : 0.15 + i * 0.14 + 0.12} className="ov-step">
          <span className="hud rv">✕ {s.target}</span>
          <b className="title-slam sunset-text rv" style={S(1)}>{String(i + 1).padStart(2, "0")} {s.step}</b>
          <p className="rv" style={S(2)}>{s.detail}</p>
        </Screen>
      ))}

      {/* ================= 09 DRIVE-IN: the missions on the big screen ================= */}
      <Screen shot="s09_drivein" a={0} b={0.08} className="ov-chapter right">
        <h2 className="title-slam chrome rv">The missions</h2>
        <p className="hud rv" style={S(2)}>Tonight at the drive-in</p>
      </Screen>
      {[...missions, null].map((m, i, arr) => {
        const step = 0.9 / arr.length;
        const a = 0.09 + i * step;
        return (
          <Surf key={m?.id ?? "side"} shot="s09_drivein" surf="screen" a={a} b={i === arr.length - 1 ? 1 : a + step - 0.02} hold={i === arr.length - 1} w={1280} className="cinema">
            {m ? (
              <>
                <p className="led-kick rv">● Now showing <b>{m.number} / 0{missions.length}</b> <em>{m.status}</em></p>
                <h3 className="led-title rv" style={S(1)}>{m.name}</h3>
                <p className="led-big small rv" style={S(2)}>&ldquo;{m.tagline}&rdquo;</p>
                <p className="led-copy rv" style={S(3)}><b>Built:</b> {m.built}</p>
                <div className="led-actions rv" style={S(4)}>
                  <button type="button" onClick={() => setMission(m)}>Case study</button>
                  {m.url && <a href={m.url} target="_blank" rel="noopener noreferrer">▶ {m.linkLabel}</a>}
                </div>
              </>
            ) : (
              <>
                <p className="led-kick rv">● Bonus features · Side quests</p>
                <div className="led-cols">
                  {sideQuests.map((q, k) => (
                    <div key={q.id} className="rv" style={S(k + 1)}>
                      <h3 className="led-title sm">{q.name}</h3>
                      <p className="led-copy">&ldquo;{q.tagline}&rdquo; {q.detail}</p>
                      <div className="led-actions">
                        {q.url ? <a href={q.url} target="_blank" rel="noopener noreferrer">▶ {q.linkLabel}</a> : <span>{q.linkLabel}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </Surf>
        );
      })}

      {/* ================= 10 TOWER SCREEN: experience ================= */}
      <Screen shot="s10_tower" a={0} b={0.14} className="ov-chapter">
        <h2 className="title-slam chrome rv">{experience.heading}</h2>
        <p className="hud rv" style={S(2)}>Look up</p>
      </Screen>
      {experience.jobs.map((j, i) => (
        <Surf key={j.company} shot="s10_tower" surf="screen" a={0.16 + i * 0.28} b={0.16 + i * 0.28 + 0.26}>
          <p className="led-kick rv">● {j.dates} · {j.place}</p>
          <h3 className="led-title sm rv" style={S(1)}>{j.company}</h3>
          <p className="led-sub rv" style={S(2)}>{j.title}</p>
          <ul className="led-points">
            {j.points.map((p, k) => (
              <li key={p} className="rv" style={S(k + 3)}><Rich text={p} /></li>
            ))}
          </ul>
        </Surf>
      ))}
      <Surf shot="s10_tower" surf="screen" a={0.72} b={1} hold>
        <p className="led-kick rv">● Education</p>
        <h3 className="led-title sm rv" style={S(1)}>{education.school}</h3>
        <p className="led-sub rv" style={S(2)}>{education.degree} · {education.dates}</p>
        <p className="led-copy em rv" style={S(3)}>{experience.caption}</p>
      </Surf>

      {/* ================= 11 SUNSET: THE END + credits ================= */}
      <Screen shot="s11_sunset" a={0.08} b={0.4} className="ov-center">
        <h2 className="title-slam sunset-text ov-end rv">The End</h2>
      </Screen>
      <Screen shot="s11_sunset" a={0.44} b={1} className="ov-credits">
        {credits.map((c, i) => (
          <div key={c.role} className="rv" style={S(i)}>
            <p className="hud">{c.role}</p>
            <p className="title-slam">{c.name}</p>
          </div>
        ))}
      </Screen>

      {/* ================= 12 CONTACT: post-credits billboard ================= */}
      <Surf shot="s12_contact" surf="board" a={0.1} b={1} hold className="contact">
        <p className="led-kick rv">● Post-credits scene</p>
        <h2 className="led-title rv" style={S(1)}>{contact.heading}</h2>
        <p className="led-copy rv" style={S(2)}>{contact.text}</p>
        <div className="led-actions big rv" style={S(3)}>
          <a href={`mailto:${profile.email}`}>Email me</a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href={profile.resume}>Résumé</a>
        </div>
      </Surf>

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
      {!have.has("s12_contact") && ready && progress > 0.97 && (
        <div className="film-tail hud">
          <a href={`mailto:${profile.email}`}>Email me</a> · <button type="button" onClick={onResume}>Full résumé</button>
        </div>
      )}

      {!ready && (
        <div className="film-loader">
          <p className="hud ov-kick">{profile.name}</p>
          <p className="title-slam sunset-text text-6xl sm:text-8xl">Moving Out</p>
          <div className="ld-bar"><i style={{ transform: `scaleX(${loaded})` }} /></div>
          <p className="hud text-xs text-cream/60">Loading the city · {Math.round(loaded * 100)}%</p>
        </div>
      )}

      <div ref={spacer} className="film-spacer" />
      <AnimatePresence>{mission && <MissionModal m={mission} onClose={() => setMission(null)} />}</AnimatePresence>
    </div>
  );
}
