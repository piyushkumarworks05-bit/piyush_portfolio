# Google Flow prompts: "Moving Out"

One prompt per scene of the site. Each clip is a short **8-second loop** that plays behind
that scene's buttons and text. The website adds all the words, so the clips should have **no text at all**.

## Before you start
1. In Flow, add your two photos (the garage and warehouse shots) as **ingredients / reference images**.
2. Make every clip **16:9, 1080p**.
3. Start **every** prompt with the two "locks" below, word for word. That's what keeps you, the outfit and the car the same in every shot.
4. Generate in order. When Flow lets you, start each clip from the last frame of the one before.

### Character lock (paste first)
> Same young man as the reference images: dark wavy voluminous hair, thick eyebrows, light stubble, small earring; black oversized leather biker jacket, white ribbed tank top, silver chain, baggy light-wash blue jeans, black belt with silver buckle, chunky black lace-up combat boots. Confident, cool, a little cocky.

### World + style lock (paste second)
> Neon dusk city: hot-pink and purple sky, orange sunset, teal accents, palm trees, glass skyline. Cinematic 35mm look, anamorphic lens flares, soft film grain, rich contrast. The convertible is a black classic 1960s American convertible with a cream leather interior and chrome trim. **No text, no words, no logos, no signs with writing, no watermarks, no captions, no extra people.** Smooth, seamless loop.

---

## Scene prompts
After the two locks, add the scene line. Save each clip with the file name shown, put it in
`public/scenes/`, and type the same path into `sceneVideos` in `src/data/content.ts`.

| # | File name | Scene line to add |
|---|---|---|
| 1 | `moving-out.mp4` | Top-down drone shot looking straight down on a messy bedroom at dusk, slowly descending. He zips a black suitcase on the bed. Neon light through window blinds paints pink stripes across the room. |
| 2 | `the-bag.mp4` | Medium shot in an industrial warehouse with golden light rays. He lifts a black duffel bag stuffed with cash stacks onto his shoulder and smirks at the camera. Slow motion, dust in the light. |
| 3 | `drift-city.mp4` | Low tracking shot: the black convertible drifts around a wet neon city corner at night, tyre smoke billowing, pink and teal reflections on the road, palm trees whipping past. He is driving, one hand on the wheel. |
| 4 | `the-chase.mp4` | Inside the convertible at speed on a highway at night. Over-the-shoulder shot as he slowly looks back at the camera, sunglasses on, wind in his hair, red and blue police lights flashing on his face. Intense, calm stare. |
| 5 | `showdown.mp4` | Dark alley with neon signs and rain. He stands beside the convertible, turns to face the camera and points two fingers like finger-guns, with a neon flash and sparks. Stylized, music-video energy, no real weapons. |
| 6 | `rear-view.mp4` | Close-up of the convertible's chrome rear-view mirror while driving along a coastal road at sunset; the mirror shows the city skyline shrinking behind. Warm, nostalgic glow. |
| 7 | `the-end.mp4` | Wide shot: the black convertible drives away down a palm-lined road into a huge orange sunset; the camera slowly rises to a top-down aerial view. |
| 8 | `post-credits.mp4` | Close-up of a phone lighting up and buzzing on the convertible's cream leather passenger seat at dusk, neon city reflections in the windshield. No text on the phone screen. |

### After you download a clip
- Keep it short (8 s is perfect) and under ~8 MB. If a clip is bigger, compress it at **handbrake.fr** ("Web" preset).
- Check Flow's terms for watermarks and attribution, and keep any attribution it requires.
- Example: you saved `public/scenes/drift-city.mp4`. In `src/data/content.ts`, change
  `"drift-city": ""` to `"drift-city": "/scenes/drift-city.mp4"`.

## Music (optional)
Use a track you're allowed to use: royalty-free, or made with an AI music tool whose terms allow commercial use.
Don't use a famous song, or the site can get copyright claims.
Suggested style prompt: *"Dark synthwave / trap crossover, 100 BPM, heavy 808s, neon 80s synth lead, cinematic and swaggering, instrumental, loopable."*
Save it as `public/theme.mp3`. It only plays when a visitor turns sound on.
