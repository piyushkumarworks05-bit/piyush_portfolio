# The trailer: running order + shot prompts

The site is a **trailer you scroll through**. Shots from your video play between full-screen trailer
**cards**. The action cards (drift, chase, look-back, range) are animated graphics for now. Add a clip
for one, re-run the build, and the real footage replaces the card automatically. The text stays the same.

Running order (edit in `src/data/film.ts`):

| Beat | What's on screen | Shows |
|---|---|---|
| `c_open` | card | "A Piyush Kumar production" |
| `s02_exit` | your clip: drone view, walking out of the club | Name + role |
| `c_city` | card: "Bangalore" location card | Hook quote |
| `s03_walk` | your clip: frontal walk with the duffel | About (lyric captions) |
| `c_origin` | card | Origin stories + "I write a PRD" |
| `s04_profile` | your clip: side profile | The numbers |
| `k_drift` | **card, or `drift.mp4`** | The missions |
| `k_chase` | **card, or `chase.mp4`** | Wanted ★★★★★ + skills |
| `s05_rear` | your clip: walking to the car | Side quests |
| `k_range` | **card, or `range.mp4`** | The playbook |
| `s06_call` | your clip: the phone call | Experience + education |
| `k_lookback` | **card, or `lookback.mp4`** | "Never look back." |
| `s08_depart` | your clip: driving off | The End + credits |
| `c_final` | card | Contact |

## Settings for every clip
- **All clips must be the same shape.** Your current video is portrait (9:16). On a laptop the site shows
  portrait footage as a tall column with the text beside it. **16:9 at 1080p looks best**; if you switch,
  re-make the whole set at 16:9 so the shots match.
- **Download the full-quality 1080p file.** The current video is a 360×640 preview, so it looks soft on big screens.
- No cigarettes, no text, and no signs with names. (The "…City" neon on the boulevard has been blurred out.)
- Save into `footage/` with the exact file name, then run `python3 tools/build_film.py`.

### Paste this at the start of EVERY prompt (character + world lock)
> Same young man as the reference: dark wavy voluminous hair, thick eyebrows, small earring, silver chain; black leather biker jacket, white ribbed tank top, baggy light-wash blue jeans, black belt, chunky black combat boots. Cocky, confident music-video swagger. His car is a sleek black modern convertible sports car with a dark red leather interior and thin pink neon underglow. Setting: a neon coastal city at night, wet pavement with pink and teal reflections, palm trees, art-deco buildings. Cinematic 35mm, anamorphic flares, film grain, rich contrast. No text, no words, no logos, no signs with names, no watermarks, no cigarettes.

## New clips (these replace the cards)

| File name | Prompt (add after the lock) |
|---|---|
| `drift.mp4` | Low-angle shot at night: the black convertible drifts sideways around a wide wet corner, tyre smoke glowing pink in the neon, palm trees whipping past. He is at the wheel, one hand on the steering wheel, calm. The camera whips around with the car. |
| `chase.mp4` | Night boulevard with red and blue police lights flashing in the distance behind. Tracking shot beside the speeding convertible, wind in his hair, police cars far behind, light rain, motion blur. |
| `lookback.mp4` | Close-up from the passenger side as he drives: he slowly turns his head to look back over his shoulder at the red and blue lights behind, then back at the road with a slight smirk. Slow motion. |
| `range.mp4` | Rooftop at night with the neon skyline behind: he shoots a row of glass bottles on a ledge one by one, glass shattering in slow motion with sparks. No people are targeted. |

## Re-shoot in HD (optional; save as one video, `film.mp4`)
These are your current shots, in this order. Afterwards, update the start/end seconds in `film.config.json`.
1. Top-down drone view: he walks out of the doors of an art-deco club under a fan-shaped neon sign and down the steps, carrying a black duffel.
2. Long frontal walk toward the camera down the neon boulevard with the duffel.
3. Side-profile tracking shot as he walks past palm trees.
4. Rear tracking shot as he walks to the convertible and drops the duffel on the seat.
5. He leans on the car and takes a phone call, looking up at the camera.
6. He drives away while the camera pulls back and rises over the car.
