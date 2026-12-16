# Piyush Kumar: "Moving Out" 🌴

A portfolio that plays like a **game trailer**. Scrolling plays the trailer: Piyush walks out of the club,
down the neon boulevard, to the convertible, takes the call and drives off. Between shots come
full-screen trailer cards (location card, drift, police chase, look-back, target range) with hard cuts,
flashes and title slams. The portfolio text appears over each beat.
In a hurry? **⏭ Résumé** opens a plain Résumé mode (also at `yoursite.com/#resume`).

## 🎬 The trailer: "City of Sins" (how it works)
1. The film is your 36-shot storyboard. Its stills live in `footage/storyboard/NN.jpg`
   (shots 32, 33 and 35, the cigarette ones, are left out).
2. `film.config.json` gives every shot a slow camera move: `"move": [zoom0, x0, y0, zoom1, x1, y1]`.
   x/y is the point of the picture kept in the middle, which matters on phones.
   Run `python3 tools/build_film.py` to rebuild `public/film/`.
3. **When you have real video for a shot**, drop it in `footage/` and swap that shot's
   `"image"`/`"move"` for `"file": "myclip.mp4"` (plus `"start"`/`"end"` seconds if needed).
   The old video set-up is saved in `footage/film.config.video.json`.
4. Running order, how long each shot lasts while scrolling, and the nav-bar chapters: `src/data/film.ts`.
   The words on each shot: `src/film/FilmMode.tsx` (the wording itself is in `src/data/content.ts`).
5. Smooth scrolling is Lenis (switched off automatically for people who prefer reduced motion).
6. A logo or sign on a wall behind you in a video? `python3 tools/clean_plate.py in.mp4 out.mp4 --box x,y,w,h --from s --to s`.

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
