/* =====================================================================
   THE FILM: how long each shot lasts while scrolling.
   vh = how much scrolling it takes to play that shot (100 = one screen).
   Bigger number = slower, more time to read what's on screen.
   Shot ids match film.config.json and FLOW_PROMPTS.md.
   ===================================================================== */
export const filmShots: Record<string, { vh: number; chapter: string }> = {
  s01_drone: { vh: 240, chapter: "" },
  s02_suitcase: { vh: 280, chapter: "Moving out" },
  s03_walkout: { vh: 360, chapter: "Origin story" },
  s04_bag: { vh: 300, chapter: "The bag" },
  s05_drift: { vh: 260, chapter: "The arsenal" },
  s06_neon: { vh: 260, chapter: "The arsenal" },
  s07_chase: { vh: 240, chapter: "The chase" },
  s08_range: { vh: 340, chapter: "The playbook" },
  s09_drivein: { vh: 640, chapter: "The missions" },
  s10_tower: { vh: 380, chapter: "Previously" },
  s11_sunset: { vh: 320, chapter: "The end" },
  s12_contact: { vh: 260, chapter: "Post-credits" },
};
