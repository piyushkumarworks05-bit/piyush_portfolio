import type { ReactNode } from "react";
import {
  about,
  contact,
  education,
  experience,
  missions,
  playbook,
  profile,
  sideQuests,
  sideQuestsIntro,
  skills,
} from "../data/content";
import { NeonButton, Rich } from "./ui/kit";

/* The plain, fast, recruiter-friendly version of everything */
export default function ResumeMode({ onPlay }: { onPlay: () => void }) {
  return (
    <div className="min-h-full bg-night">
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-white/10 bg-night/90 px-5 py-3 backdrop-blur sm:px-10">
        <span className="hud text-sm font-bold text-cream">{profile.name}</span>
        <NeonButton onClick={onPlay}>▶ Watch the movie</NeonButton>
      </header>

      <main className="mx-auto flex max-w-4xl flex-col gap-16 px-5 py-12 sm:px-10">
        <section className="relative overflow-hidden border border-pink/40 p-6 sm:p-10">
          <img src="/img/piyush-cutout.webp" alt="" className="pointer-events-none absolute -bottom-4 right-0 hidden h-[115%] opacity-90 md:block" />
          <div className="relative max-w-lg">
            <h1 className="title-slam sunset-text text-6xl sm:text-7xl">{profile.name}</h1>
            <p className="hud mt-2 text-sm font-bold text-teal">{profile.role}</p>
            <p className="title-slam neon-pink mt-5 text-2xl sm:text-3xl">&ldquo;{profile.hook}&rdquo;</p>
            <p className="mt-4 text-cream/90">{profile.oneLine}</p>
            <p className="hud mt-3 text-xs text-gold">▸ Looking for: {profile.lookingFor}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <NeonButton href={`mailto:${profile.email}`}>Say hi</NeonButton>
              <NeonButton href={profile.linkedin} variant="teal">
                LinkedIn
              </NeonButton>
              <NeonButton href={profile.resume} variant="ghost">
                Résumé (PDF)
              </NeonButton>
            </div>
          </div>
        </section>

        <Section kicker="About" title="The Origin Story">
          <p className="title-slam text-2xl text-cream">&ldquo;{about.quote}&rdquo;</p>
          <ul className="mt-4 space-y-2 text-cream/90">
            {about.stories.map((s) => (
              <li key={s.label}>▸ {s.text}</li>
            ))}
          </ul>
          <p className="title-slam neon-pink mt-5 text-2xl">{about.punchline}</p>
          <p className="mt-3 text-cream/90">{about.closing}</p>
        </Section>

        <Section kicker="Projects" title="The Missions">
          <div className="space-y-6">
            {missions.map((m) => (
              <article key={m.id} className="border-l-4 border-pink bg-white/[0.03] p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="title-slam text-3xl text-cream">
                    <span className="text-pink">{m.number} · </span>
                    {m.name}
                  </h3>
                  <span className="hud text-xs text-teal">{m.status}</span>
                </div>
                <p className="mt-1 font-semibold text-gold">&ldquo;{m.tagline}&rdquo;</p>
                <dl className="mt-3 grid gap-2 text-sm text-cream/90 sm:grid-cols-[9rem_1fr]">
                  <dt className="hud text-xs text-pink">Problem</dt>
                  <dd>{m.problem}</dd>
                  <dt className="hud text-xs text-pink">Built</dt>
                  <dd>{m.built}</dd>
                  <dt className="hud text-xs text-pink">The call I made</dt>
                  <dd>{m.call}</dd>
                  <dt className="hud text-xs text-pink">Result</dt>
                  <dd>{m.result}</dd>
                </dl>
                {m.caption && <p className="mt-2 text-sm italic text-gold">{m.caption}</p>}
                {m.url && (
                  <a href={m.url} target="_blank" rel="noopener noreferrer" className="hud mt-3 inline-block text-sm text-teal underline underline-offset-4">
                    ▶ {m.linkLabel}
                  </a>
                )}
              </article>
            ))}
          </div>
          <h3 className="hud mt-10 text-sm font-bold text-gold">🎮 Side Quests · {sideQuestsIntro}</h3>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {sideQuests.map((q) => (
              <div key={q.id} className="border border-white/15 p-4">
                <h4 className="title-slam text-2xl text-cream">{q.name}</h4>
                <p className="text-sm font-semibold text-pink">&ldquo;{q.tagline}&rdquo;</p>
                <p className="mt-1 text-sm text-cream/80">{q.detail}</p>
                {q.url ? (
                  <a href={q.url} target="_blank" rel="noopener noreferrer" className="hud mt-2 inline-block text-xs text-teal underline underline-offset-4">
                    ▶ {q.linkLabel}
                  </a>
                ) : (
                  <p className="hud mt-2 text-xs text-cream/50">▶ {q.linkLabel}</p>
                )}
              </div>
            ))}
          </div>
        </Section>

        <Section kicker="Skills" title="The Arsenal">
          <p className="title-slam text-2xl text-cream">&ldquo;{skills.quote}&rdquo;</p>
          <dl className="mt-4 grid gap-3 sm:grid-cols-[8rem_1fr]">
            {skills.categories.map((c) => (
              <div key={c.name} className="contents">
                <dt className="hud text-sm font-bold text-teal">{c.name}</dt>
                <dd className="text-cream/90">{c.items}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section kicker="How I work" title="The Playbook">
          <p className="title-slam text-2xl text-cream">&ldquo;{playbook.quote}&rdquo;</p>
          <ol className="mt-4 grid gap-3 sm:grid-cols-2">
            {playbook.steps.map((s, k) => (
              <li key={s.step} className="border-l-4 border-teal pl-3">
                <p className="title-slam text-xl text-cream">
                  {k + 1}. {s.step}
                </p>
                <p className="text-sm text-cream/80">{s.detail}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section kicker="Experience" title={experience.heading}>
          <p className="title-slam text-2xl text-cream">&ldquo;{experience.quote}&rdquo;</p>
          <div className="mt-5 space-y-6">
            {experience.jobs.map((j) => (
              <article key={j.company}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="title-slam text-2xl text-cream">
                    {j.company} <span className="text-cream/50">· {j.place}</span>
                  </h3>
                  <span className="hud text-xs text-gold">{j.dates}</span>
                </div>
                <p className="hud text-xs font-bold text-teal">{j.title}</p>
                <ul className="mt-2 space-y-1 text-cream/90">
                  {j.points.map((p) => (
                    <li key={p}>
                      ▸ <Rich text={p} />
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <p className="mt-4 italic text-gold">{experience.caption}</p>
          <div className="mt-8 border-t border-white/10 pt-5">
            <p className="hud text-xs text-pink">Education</p>
            <p className="mt-1 text-cream">
              <strong>{education.school}</strong>, {education.place}
            </p>
            <p className="text-sm text-cream/70">
              {education.degree} · {education.dates}
            </p>
          </div>
        </Section>

        <Section kicker="Contact" title={contact.heading}>
          <p className="text-cream/90">{contact.text}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <NeonButton href={`mailto:${profile.email}`}>📧 {profile.email}</NeonButton>
            <NeonButton href={profile.linkedin} variant="teal">
              LinkedIn
            </NeonButton>
            <NeonButton href={profile.github} variant="teal">
              GitHub
            </NeonButton>
            <NeonButton href={profile.resume} variant="ghost">
              Résumé (PDF)
            </NeonButton>
          </div>
        </Section>
      </main>
      <footer className="hud pb-10 text-center text-xs text-cream/40">Directed, written and starring {profile.name} · Built with AI</footer>
    </div>
  );
}

function Section({ kicker, title, children }: { kicker: string; title: string; children: ReactNode }) {
  return (
    <section>
      <p className="hud text-xs font-bold text-pink">{kicker}</p>
      <h2 className="title-slam mb-5 mt-1 text-4xl text-cream sm:text-5xl">{title}</h2>
      {children}
    </section>
  );
}
