# Google Flow shot list: "Moving Out" (the scroll film)

The website is a **film you scroll through**: 12 short clips play back to back as the visitor
scrolls, and your portfolio text gets **printed onto blank white billboards and screens** in the footage.

## ⭐ The one rule that makes it work
In every shot marked **WHITE SURFACE**, the billboard or screen must be **completely blank, plain white,
glowing slightly, with no text, logo or picture on it**. The site finds that white rectangle in
every frame automatically and paints your text onto it, so it moves with the camera.
- Keep the white panel **fully inside the frame** for most of the clip, and not hidden behind you or the car.
- Avoid other big pure-white things in those shots (white walls, white cars, bright overcast sky).
- Slow, smooth camera moves track best.

## Settings for every clip
- **16:9, 1080p, 8 seconds.** Use your garage + warehouse photos as **ingredients / references**.
- Generate in order. Where Flow allows, start each clip from the last frame of the previous one.
- Save each clip with the **exact file name** below, into the project's `footage/` folder.

### Paste this at the start of EVERY prompt (character + world lock)
> Same young man as the reference images: dark wavy voluminous hair, thick eyebrows, light stubble, small earring; black oversized leather biker jacket, white ribbed tank top, silver chain, baggy light-wash blue jeans, black belt with silver buckle, chunky black lace-up combat boots. Confident, cocky, music-video swagger. His car is a black classic 1960s American convertible with a cream leather interior and chrome trim. Setting: a sunny Miami-style coastal city at golden hour turning to neon dusk, art-deco buildings, palm trees, pink-orange sky. Cinematic 35mm look, anamorphic flares, film grain, rich contrast. No text, no words, no logos, no watermarks, no captions, no extra people in focus.

---

| # | File name | What happens (add after the lock) | Surface |
|---|---|---|---|
| 1 | `01-drone.mp4` | Epic aerial drone shot sweeping over the coastal city at sunset, beach and ocean on one side, slowly descending toward the rooftop of an art-deco apartment building. | — |
| 2 | `02-suitcase.mp4` | Top-down overhead shot looking straight down: he packs and zips a black suitcase on a messy bed, neon light through window blinds striping the room, camera slowly rotating. | — |
| 3 | `03-walkout.mp4` | Tracking shot from behind as he walks out of the building onto a palm-lined sidewalk carrying the suitcase and a black duffel bag. Ahead, a huge **blank plain white glowing billboard** is mounted flat on a pastel art-deco building facade. Camera slowly pushes toward the billboard. | **WHITE SURFACE** |
| 4 | `04-bag.mp4` | Slow-motion medium shot: he unzips the black duffel bag to reveal neat stacks of cash, smirks at the camera, throws the bag into the back seat of the black convertible and hops in over the door. | — |
| 5 | `05-drift.mp4` | Low-angle shot: the black convertible drifts around a wide corner with tyre smoke; behind it, a large **blank plain white glowing roadside billboard** on a tall pole against the sunset sky. Camera holds the billboard in frame. | **WHITE SURFACE** |
| 6 | `06-neon.mp4` | Side tracking shot at dusk: the convertible cruises slowly past a row of shopfronts. Above the shops are **three separate blank plain white glowing rectangular sign boxes**, side by side with gaps between them. | **3 WHITE SURFACES** |
| 7 | `07-chase.mp4` | Night highway, red and blue police lights flashing behind. Over-the-shoulder shot from the back seat: he slowly turns and looks back at the camera, sunglasses on, wind in his hair, calm and fearless. | — |
| 8 | `08-range.mp4` | Rooftop at dusk with the city skyline behind: he aims a handgun at a row of glass bottles on a ledge and shoots them one by one, glass shattering in slow motion. No people are targeted. | — |
| 9 | `09-drive-in.mp4` | Night at a waterfront drive-in cinema by a marina: the convertible parks facing a giant **blank plain white glowing cinema screen** on a steel frame; camera slowly rises behind the car to frame the screen. | **WHITE SURFACE** |
| 10 | `10-tower.mp4` | Night city: camera tilts up from the convertible to a skyscraper with a huge **blank plain white glowing LED screen** on its side, holding on the screen. | **WHITE SURFACE** |
| 11 | `11-sunset.mp4` | Wide shot: the convertible drives away down a palm-lined coastal road into a huge orange sunset; the camera rises to a top-down aerial view. | — |
| 12 | `12-contact.mp4` | Night, wet street with neon reflections: he leans against the convertible in front of a huge **blank plain white glowing billboard**, arms crossed, nodding at the camera. | **WHITE SURFACE** |

Shots 4 and 8 have no surface; the website adds big text over them (your stats, and your playbook steps, one per bottle).

### If Flow refuses shot 8
Change "aims a handgun" to "throws a baseball at glass bottles" or "fires a paintball marker at glass bottles". The website text works the same either way.

---

## After you've made the clips
Send me the 12 `.mp4` files (or commit them into `footage/`) and I'll run the processing step and push the result.
If you'd rather run it yourself (needs Python, ffmpeg and `pip install opencv-python-headless numpy`):
```
python3 tools/build_film.py
```
It prints how many frames each white surface was found in. Close to 100% is good.

## Music (optional)
Use a royalty-free track or one made with an AI music tool that allows commercial use. Never use a famous song.
Style idea: *"Dark synthwave / trap crossover, 100 BPM, heavy 808s, neon 80s synth lead, cinematic and swaggering, instrumental."*
Save it as `public/theme.mp3`; it plays only when the visitor turns sound on.
