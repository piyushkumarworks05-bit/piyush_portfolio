/* =====================================================================
   THE TRAILER: running order, top to bottom.
   - "v.." / "s.." ids are shots cut from your videos (see film.config.json).
   - "k.." ids are action beats: animated cards until a clip exists for them
     (drop footage/drift.mp4 or range.mp4 in and run the build).
   - "c.." ids are title cards.
   vh = how much scrolling the beat takes (100 = one screen). Bigger = slower.
   nav = which navigation-bar chapter the beat belongs to.
   ===================================================================== */
export type Beat = { id: string; vh: number; chapter: string };

export const timeline: Beat[] = [
  { id: "c_open", vh: 80, chapter: "Intro" },
  { id: "v_skyline", vh: 120, chapter: "Intro" },
  { id: "v_lights", vh: 100, chapter: "Intro" },
  { id: "v_garage", vh: 150, chapter: "Intro" },
  { id: "v_bag", vh: 210, chapter: "Intro" },
  { id: "v_key", vh: 130, chapter: "Intro" },
  { id: "v_out", vh: 90, chapter: "Intro" },
  { id: "s02_exit", vh: 100, chapter: "Origin" },
  { id: "s03_walk", vh: 190, chapter: "Origin" },
  { id: "s04_profile", vh: 140, chapter: "Origin" },
  { id: "k_drift", vh: 480, chapter: "Missions" },
  { id: "s05_rear", vh: 150, chapter: "Missions" },
  { id: "k_chase", vh: 280, chapter: "Arsenal" },
  { id: "k_range", vh: 300, chapter: "Playbook" },
  { id: "s06_call", vh: 300, chapter: "Experience" },
  { id: "k_lookback", vh: 100, chapter: "Experience" },
  { id: "s08_depart", vh: 200, chapter: "Contact" },
  { id: "c_final", vh: 160, chapter: "Contact" },
];

/* the navigation bar: number + label, in order */
export const navChapters = ["Origin", "Missions", "Arsenal", "Playbook", "Experience", "Contact"];

export const filmShots: Record<string, Beat> = Object.fromEntries(timeline.map((b) => [b.id, b]));
