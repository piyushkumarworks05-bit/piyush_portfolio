/* =====================================================================
   THE TRAILER: running order, top to bottom.
   - "s.." ids are shots cut from your footage (see film.config.json).
   - "k.." ids are trailer CARDS: full-screen graphics for the action beats.
     Drop a clip for one into /footage (name in film.config.json), run
     `python3 tools/build_film.py`, and the real footage replaces the card.
   - "c.." ids are always cards (title / location cards).
   vh = how much scrolling the beat takes (100 = one screen). Bigger = slower.
   ===================================================================== */
export type Beat = { id: string; vh: number; chapter: string };

export const timeline: Beat[] = [
  { id: "c_open", vh: 150, chapter: "" },
  { id: "s02_exit", vh: 230, chapter: "" },
  { id: "c_city", vh: 170, chapter: "Bangalore" },
  { id: "s03_walk", vh: 300, chapter: "Origin story" },
  { id: "c_origin", vh: 300, chapter: "Origin story" },
  { id: "s04_profile", vh: 300, chapter: "The record" },
  { id: "k_drift", vh: 640, chapter: "The missions" },
  { id: "k_chase", vh: 380, chapter: "The arsenal" },
  { id: "s05_rear", vh: 200, chapter: "Side quests" },
  { id: "k_range", vh: 420, chapter: "The playbook" },
  { id: "s06_call", vh: 440, chapter: "Previously" },
  { id: "k_lookback", vh: 150, chapter: "Previously" },
  { id: "s08_depart", vh: 420, chapter: "The end" },
  { id: "c_final", vh: 200, chapter: "Post-credits" },
];

export const filmShots: Record<string, Beat> = Object.fromEntries(timeline.map((b) => [b.id, b]));
