# Piyush Kumar: "Moving Out" 🌴

A portfolio that plays like a music video. **Scrolling plays a cinematic film** of Piyush moving out:
packing the suitcase, grabbing the bag, drifting, the police chase, the rooftop, the drive-in.
The portfolio text is **printed onto the billboards and screens inside the footage**.
In a hurry? **⏭ Résumé** opens a plain Résumé mode (also at `yoursite.com/#resume`).

## 🎬 The film (how it works)
1. Make the 12 clips in Google Flow using **`FLOW_PROMPTS.md`** (the blank white billboards matter!).
2. Put them in `footage/` and run `python3 tools/build_film.py` (or send them to Claude to do it).
   This cuts them into frames in `public/film/` and finds the white billboards in every frame.
3. That's it. When `public/film/` exists, the site plays the film. Until then it shows the
   interactive photo version (8 playable scenes) so the site is never empty.

How long each shot lasts while scrolling: `src/data/film.ts`.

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
src/film/                  ← the scroll-film player (engine + what's printed on each billboard)
tools/build_film.py        ← turns footage/*.mp4 into frames + billboard tracking
footage/                   ← put the Google Flow clips here
src/components/scenes/     ← the 8 scenes of the interactive photo version (MovingOut, TheBag, DriftCity, TheChase,
                             Showdown, RearView, TheEnd, PostCredits)
src/components/ResumeMode.tsx  ← the plain résumé page
public/img/                ← photos (game logos removed)
FLOW_PROMPTS.md            ← the 12-shot list with ready-to-paste prompts
```
