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

type CardKind = "black" | "sunset" | "dark" | "drift" | "siren" | "range" | "garage";

/* Full-screen trailer card graphic (drawn under that beat's text) */
function Card({ id, kind }: { id: string; kind: CardKind }) {
  return (
    <div data-ov data-shot={id} data-a={0} data-b={1} className={`ov card card-${kind}`} aria-hidden>
      {kind === "sunset" && <i className="card-sun" />}
      {kind === "garage" && <img className="card-photo" src="/img/sin-city-garage.webp" alt="" loading="lazy" />}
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
        <h2 className="wide-title ov-chap">{title}</h2>
      </div>
    </div>
  );
}

/* First screen: the Sin City garage photo, animated like a title sequence.
   Fade up from black, headlights switch on, the SIN CITY neon flickers to life, a light sweep,
   and a slow camera move (laptops: push in on your face; phones: pan from the sign to you).
   The titles land on those beats. Reduced motion: the final frame, no movement. */
function Hero({ ready, reduced }: { ready: boolean; reduced: boolean }) {
  const [step, setStep] = useState(reduced ? 2 : -1); // 0 credit · 1 city · 2 name
  useEffect(() => {
    if (reduced || !ready) return;
    const t = [setTimeout(() => setStep(0), 500), setTimeout(() => setStep(1), 2300), setTimeout(() => setStep(2), 4600)];
    return () => t.forEach(clearTimeout);
  }, [ready, reduced]);
  const play = ready && !reduced;
  return (
    <>
      <div data-ov data-shot="c_hero" data-a={0} data-b={1} className={`ov card hero-still ${play ? "play" : ""} ${reduced ? "still" : ""}`} aria-hidden>
        <div className="hero-stage">
          <div className="hero-cam">
            <img src="/hero/garage-base.webp" alt="" />
            <img className="hero-sign" src="/hero/garage-sign.webp" alt="" />
            <i className="hero-lamp" style={{ left: "18.4%", top: "59.6%" }} />
            <i className="hero-lamp" style={{ left: "21.7%", top: "59.6%" }} />
            <i className="hero-lamp" style={{ left: "38.4%", top: "60.2%" }} />
            <i className="hero-lamp" style={{ left: "40.5%", top: "60.2%" }} />
            <i className="hero-sweep" />
          </div>
        </div>
        <i className="hero-shade" />
        <i className="hero-black" />
      </div>
      <section data-ov data-shot="c_hero" data-a={0} data-b={0.8} className="ov hero-copy">
        <p className={`hud ov-credit hero-step ${step === 0 ? "on" : ""}`}>A {profile.name} production</p>
        <div className={`hero-step hero-city ${step === 1 ? "on" : ""}`}>
          <p className="hud ov-kick">Welcome to the</p>
          <h2 className="wide-title ov-city">City of Sins</h2>
        </div>
        <div className={`hero-step hero-name ${step >= 2 ? "on" : ""}`}>
          <p className="ov-kick">Starring</p>
          <h1 className="title-slam sunset-text ov-name">{profile.firstName} {profile.lastName}</h1>
          <p className="hud ov-role">{profile.role}</p>
        </div>
        <div className={`scroll-cue hud ${step >= 2 ? "on" : ""}`} aria-hidden>
          Scroll to play <i />
        </div>
      </section>
    </>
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
    const lenis = reduced ? null : new Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: true, syncTouch: true, syncTouchLerp: 0.08, touchInertiaExponent: 1.7, touchMultiplier: 2.1, allowNestedScroll: false });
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

      {/* ================= FIRST SCREEN: the hero video ================= */}
      <Hero ready={ready} reduced={reduced} />

      {/* ================= THE WALK-UP ================= */}
      <Screen shot="v00" a={0.12} b={0.55} className="ov-lyric">
        <p className="hud ov-role rv">{profile.role}</p>
        <p className="ov-body rv" style={S(1)}>{profile.oneLine}</p>
      </Screen>
      <Screen shot="v00" a={0.62} b={1} className="ov-lyric">
        <p className="title-slam ov-quote slam rv">&ldquo;{profile.hook}&rdquo;</p>
      </Screen>

      {/* ================= 2 · THE PICKUP · 01 ORIGIN ================= */}
      <Screen shot="v02" a={0} b={1} className="ov-lyric">
        <Chap n="01" title="Origin story" kicker="The keys were handed over early" />
      </Screen>
      {(["v03", "v04", "v05"] as const).map((id, i) =>
        about.stories[i] ? (
          <Screen key={id} shot={id} a={0.04} b={1} className="ov-lyric">
            <p className="hud ov-kick rv">Exhibit {pad2(i + 1)} · {about.stories[i].label}</p>
            <p className="ov-story rv" style={S(1)}>{about.stories[i].text}</p>
          </Screen>
        ) : null
      )}

      {/* ================= 3 · THE IGNITION ================= */}
      <Screen shot="v06" a={0.04} b={1} className="ov-lyric">
        <p className="title-slam neon-pink ov-quote slam rv">{about.punchline}</p>
        <p className="ov-small-body rv" style={S(2)}>{about.closing}</p>
      </Screen>
      <Screen shot="v07" a={0.04} b={1} className="ov-lyric">
        {about.quote.split(". ").map((line, i, arr) => (
          <p key={line} className={`title-slam ov-hit stack slam rv ${i === arr.length - 1 ? "sunset-text" : "text-cream"}`} style={S(i * 3)}>
            {line.replace(/\.$/, "")}.
          </p>
        ))}
      </Screen>
      <Screen shot="v08" a={0.04} b={1} className="ov-lyric">
        <p className="hud ov-kick rv">The numbers</p>
        <div className="stat-row">
          {filmStats.map(([n, l], i) => (
            <div key={l} className="rv" style={S(i + 1)}>
              <b className="title-slam sunset-text">{n}</b>
              <span className="hud">{l}</span>
            </div>
          ))}
        </div>
      </Screen>

      {/* ================= 4 · ACROSS THE BAY · 02 MISSIONS ================= */}
      <Screen shot="v09" a={0.1} b={1} className="ov-center">
        <Chap n="02" title="The missions" kicker={`${missions.length} products · shipped with AI`} />
      </Screen>
      {missions.slice(0, 5).map((m, i) => (
        <Screen key={m.id} shot={["v10", "v11", "v12", "v13", "v14"][i]} a={0.04} b={1} className="ov-panel">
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
      ))}

      {/* ================= 5 · THE DELIVERY ================= */}
      <Screen shot="v15" a={0.04} b={1} className="ov-panel">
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
      <Screen shot="v16" a={0} b={1} className="ov-lyric">
        <Chap n="03" title="The playbook" kicker={playbook.quote} />
      </Screen>
      <Screen shot="v17" a={0.04} b={1} className="ov-panel">
        <div className="panel wide">
          <p className="led-kick rv">● The playbook · how a product leaves my hands</p>
          <ol className="step-grid">
            {playbook.steps.map((st, i) => (
              <li key={st.step} className="rv" style={S(i + 1)}>
                <b>{pad2(i + 1)} {st.step}</b>
                <span>{st.detail}</span>
              </li>
            ))}
          </ol>
        </div>
      </Screen>

      {/* ================= 6 · THE SETUP · 04 ARSENAL ================= */}
      <Screen shot="v18" a={0} b={1} className="ov-lyric">
        <p className="wanted rv" aria-label="Wanted level 5">★★★★★</p>
        <Chap n="04" title="Wanted" kicker="by every team that ships" />
      </Screen>
      <Screen shot="v19" a={0.04} b={1} className="ov-panel">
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

      {/* ================= 7 · THE PURSUIT · 05 EXPERIENCE ================= */}
      <Screen shot="v21" a={0.04} b={1} className="ov-lyric">
        <Chap n="05" title="Previously" kicker="Rap sheet · in the real world" />
      </Screen>
      {experience.jobs.slice(0, 2).map((j, i) => (
        <Screen key={j.company} shot={["v22", "v23"][i]} a={0.04} b={1} className="ov-panel">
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
      <Screen shot="v24" a={0.04} b={1} className="ov-panel">
        <div className="panel">
          <p className="led-kick rv">● Education</p>
          <h3 className="led-title sm rv" style={S(1)}>{education.school}</h3>
          <p className="led-sub rv" style={S(2)}>{education.degree} · {education.dates}</p>
        </div>
      </Screen>
      <Screen shot="v25" a={0} b={1} className="ov-lyric">
        <p className="title-slam ov-quote text-cream slam rv">Never look back.</p>
        <p className="ov-small-body rv" style={S(2)}>{experience.caption}</p>
      </Screen>

      {/* ================= 8 · THE STOP · 9 · THE ARREST · 06 CONTACT ================= */}
      <Screen shot="v26" a={0} b={1} className="ov-center">
        <p className="hud ov-kick rv">Road closed</p>
        <h2 className="wide-title ov-quote rv" style={S(1)}>End of the road?</h2>
      </Screen>
      <Screen shot="v27" a={0.04} b={1} className="ov-center">
        <p className="title-slam ov-quote text-cream slam rv">Eight cruisers. One builder.</p>
        <p className="title-slam sunset-text ov-quote slam rv" style={S(3)}>Zero panic.</p>
      </Screen>
      <Screen shot="v28" a={0} b={1} className="ov-lyric">
        <p className="title-slam ov-quote slam rv">Works best under pressure.</p>
      </Screen>
      <Screen shot="v30" a={0} b={1} className="ov-center">
        <h2 className="title-slam sunset-text ov-end slam rv">Caught.</h2>
        <p className="hud ov-small rv" style={S(2)}>Finally, someone did.</p>
      </Screen>
      <Screen shot="v31" a={0} b={0.3} className="ov-lyric">
        <h2 className="title-slam sunset-text ov-end slam rv">The End</h2>
      </Screen>
      <Screen shot="v31" a={0.3 + 12 / vhOf("v31")} b={1} className="ov-credits">
        {credits.map((c, i) => (
          <div key={c.role} className="rv" style={S(i)}>
            <p className="hud">{c.role}</p>
            <p className="title-slam">{c.name}</p>
          </div>
        ))}
      </Screen>
      <Card id="c_final" kind="garage" />
      <Screen shot="c_final" a={0} b={1} hold className="ov-contact-split">
        <div className="contact-copy">
          <Chap n="06" title="Contact" kicker="Post-credits scene · You caught him. Now hire him." />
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
        </div>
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
          <p className="title-slam sunset-text text-6xl sm:text-8xl">City of Sins</p>
          <div className="ld-bar"><i style={{ transform: `scaleX(${loaded})` }} /></div>
          <p className="hud text-xs text-cream/60">Loading the city · {Math.round(loaded * 100)}%</p>
        </div>
      )}

      <div ref={spacer} className="film-spacer" />
      <AnimatePresence>{mission && <MissionModal m={mission} onClose={() => setMission(null)} />}</AnimatePresence>
    </div>
  );
}
