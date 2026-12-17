# Piyush Kumar: "Moving Out" 🌴

A portfolio that plays like a **game trailer**. Scrolling plays the trailer: Piyush walks out of the club,
down the neon boulevard, to the convertible, takes the call and drives off. Between shots come
full-screen trailer cards (location card, drift, police chase, look-back, target range) with hard cuts,
flashes and title slams. The portfolio text appears over each beat.
In a hurry? **⏭ Résumé** opens a plain Résumé mode (also at `yoursite.com/#resume`).

## 🎬 The trailer: "City of Sins" (how it works)
1. Your 9 clips live in `footage/clips/01.mp4 … 09.mp4` (one per storyboard sequence).
2. `film.config.json` says which seconds of which clip become each shot, plus:
   `delogo` (patches the AI generator's little sparkle watermark), `crop` (removes black bars) and
   `move` (slow push-in; the x value keeps you centred on phones).
   All cigarette moments are cut out. Rebuild with `python3 tools/build_film.py`.
2b. The **first screen** is your Sin City garage photo, animated with CSS only: it fades up,
   the headlights and the neon sign flicker on, a light sweep passes, and the camera pushes in
   (on phones it pans from the sign across to you). Files: `public/hero/garage-base.webp`
   (photo without the sign) and `public/hero/garage-sign.webp` (the sign). Styles: `.hero-still`
   in `src/film/film.css`. Your walk-up clip `00-hero.mp4` is the next shot (`v00`).
3. Running order and scroll length of each shot (about 50 = one second of video at real speed;
   the heroic moments get more): `src/data/film.ts`. Words on each shot: `src/film/FilmMode.tsx`,
   wording itself: `src/data/content.ts`. Your photo on the last screen (GTA sign replaced by a "Sin City" neon): `public/img/sin-city-garage.webp`.
4. Smooth scrolling is Lenis with touch momentum (one swipe carries the film forward on phones);
   it switches off for people who prefer reduced motion.
5. The storyboard stills (`footage/storyboard/`) and the older set-up
   (`footage/film.config.video.json`) are kept as a backup.

If `public/film/` is ever deleted, the site falls back to the interactive photo version.

---

## ✏️ Changing words, links or projects
Open **`src/data/content.ts`**. Every piece of text on the site is in that one file.
Change the words between the quotes, save, and you're done. You never need to touch anything else.

| I want to… | Do this |
|---|---|
| Add the film | See "The film" above |
| Add music | Put an mp3 at `public/theme.mp3` |
| Update my résumé | Replace `public/resume.pdf` (keep the same name) |
| Add the BOBI video | Paste the link into the `bobi` entry's `url` in `content.ts` |

---

## ▶️ Run it on your computer
You only do steps 1–2 once.

1. Install **Node.js** (the "LTS" version) from **nodejs.org**.
2. Download this project: on GitHub press **Code → Download ZIP** and unzip it (or `git clone` it).
3. Open a terminal **inside the project folder**:
   - Mac: right-click the folder → *New Terminal at Folder*
   - Windows: open the folder, click the address bar, type `cmd`, press Enter
4. Type these, pressing Enter after each:
   ```
   npm install
   npm run dev
   ```
5. Open the link it prints (usually **http://localhost:5173**). Edits you save show up instantly.
   Press `Ctrl + C` in the terminal to stop it.

---

## 🚀 Put it online (free) with Vercel
1. Make sure the code is on GitHub (it already is, in this repo).
2. Go to **vercel.com** → *Sign up with GitHub*.
3. Click **Add New… → Project**, pick **piyush_portfolio**, then click **Import**.
4. Vercel detects everything automatically (Framework: *Vite*). Just press **Deploy**.
5. In about a minute you get a live link like `piyush-portfolio.vercel.app`. 🎉

From then on, every change pushed to GitHub goes live by itself.
Custom domain: in Vercel open the project → *Settings → Domains* → add your domain.

**Netlify instead?** netlify.com → *Add new site → Import from Git* → pick the repo →
build command `npm run build`, publish directory `dist` → *Deploy*.

> Deploying from a branch other than `main`? In Vercel, pick that branch under
> *Settings → Git → Production Branch*, or merge the branch into `main` first.

---

## 🧰 What's inside (for the curious)
- **Vite + React + TypeScript** for the site, **Tailwind CSS** for styling, **Framer Motion** for animation
- Sound effects are generated in the browser (no files needed); music and sound are **off by default**
- Works on phones (swipe the mission billboards, slide to answer the phone)
- Respects *Reduce motion* settings (no shake, zoom or flashing, just simple fades)
- Fully keyboard-accessible (Tab to move, Enter to press, including the hold-to-zip button)

```
src/data/content.ts        ← all your words and links
src/film/                  ← the trailer player (engine + the text shown on each beat)
tools/build_film.py        ← turns footage/*.mp4 into frames (cuts shots, blurs signs)
footage/                   ← your video (film.mp4) + any extra clips
src/components/scenes/     ← the 8 scenes of the interactive photo version (MovingOut, TheBag, DriftCity, TheChase,
                             Showdown, RearView, TheEnd, PostCredits)
src/components/ResumeMode.tsx  ← the plain résumé page
public/img/                ← photos (game logos removed)
FLOW_PROMPTS.md            ← trailer running order + prompts for the action clips
```
