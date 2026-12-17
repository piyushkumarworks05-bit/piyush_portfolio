/* =====================================================================
   CITY OF SINS — the running order of the scroll film, top to bottom.
   Every "vNN" beat is one shot cut from your clips in footage/clips
   (which seconds of which clip: film.config.json). "c.." ids are title cards.
   vh = how much scrolling the beat takes (100 = one screen). Bigger = slower.
   About 50vh per second of video plays at real speed; the few heroic
   moments (the slide, the stare, the glance, the surround) get extra.
   chapter = which navigation-bar chapter is lit while it plays.
   ===================================================================== */
export type Beat = { id: string; vh: number; chapter: string };

export const timeline: Beat[] = [
  // OPENING (footage/clips/00-intro.mp4): the close-up, then the walk into the garage
  { id: "i01", vh: 190, chapter: "Intro" }, // ★ close-up at sunset: the first screen
  { id: "i02", vh: 260, chapter: "Intro" }, // walks in through the garage door
  // 2 · THE PICKUP
  { id: "v02", vh: 80, chapter: "Origin" }, // keys
  { id: "v03", vh: 110, chapter: "Origin" }, // the weight
  { id: "v04", vh: 110, chapter: "Origin" }, // back to the car
  { id: "v05", vh: 110, chapter: "Origin" }, // rear bench
  // 3 · THE IGNITION
  { id: "v06", vh: 110, chapter: "Origin" }, // driver's door
  { id: "v07", vh: 120, chapter: "Origin" }, // behind the wheel
  { id: "v08", vh: 130, chapter: "Origin" }, // the gear stick: the numbers
  { id: "v09", vh: 150, chapter: "Missions" }, // ★ the slide, tyre smoke
  // 4 · ACROSS THE BAY
  { id: "v10", vh: 120, chapter: "Missions" }, // clear of the gate
  { id: "v11", vh: 120, chapter: "Missions" }, // the bridge
  { id: "v12", vh: 120, chapter: "Missions" }, // open road
  { id: "v13", vh: 120, chapter: "Missions" }, // the junction
  // 5 · THE DELIVERY
  { id: "v14", vh: 120, chapter: "Missions" }, // the pier
  { id: "v15", vh: 120, chapter: "Missions" }, // retrieve the bag
  { id: "v16", vh: 90, chapter: "Playbook" }, // the last few steps
  { id: "v17", vh: 150, chapter: "Playbook" }, // ★ change of hands
  // 6 · THE SETUP
  { id: "v18", vh: 90, chapter: "Arsenal" }, // police lights in his sunglasses
  { id: "v19", vh: 150, chapter: "Arsenal" }, // ★ recognition
  { id: "v20", vh: 70, chapter: "Arsenal" }, // back inside the car
  { id: "v21", vh: 110, chapter: "Experience" }, // the first siren
  // 7 · THE PURSUIT
  { id: "v22", vh: 140, chapter: "Experience" }, // ★ the glance
  { id: "v23", vh: 130, chapter: "Experience" }, // coastal bend
  { id: "v24", vh: 110, chapter: "Experience" }, // under the searchlight
  { id: "v25", vh: 100, chapter: "Experience" }, // toward the towers
  // 8 · THE STOP
  { id: "v26", vh: 80, chapter: "Contact" }, // road closed
  { id: "v27", vh: 130, chapter: "Contact" }, // ★ surrounded
  { id: "v28", vh: 70, chapter: "Contact" }, // out of the car
  // 9 · THE ARREST
  { id: "v30", vh: 100, chapter: "Contact" }, // ★ two clicks
  { id: "v31", vh: 170, chapter: "Contact" }, // led away
  { id: "c_final", vh: 150, chapter: "Contact" },
];

/* the navigation bar: number + label, in the order they play */
export const navChapters = ["Origin", "Missions", "Playbook", "Arsenal", "Experience", "Contact"];

export const filmShots: Record<string, Beat> = Object.fromEntries(timeline.map((b) => [b.id, b]));
