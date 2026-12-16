/* =====================================================================
   CITY OF SINS — the running order of the scroll film, top to bottom.
   Every "sbNN" beat is shot NN of the storyboard (footage/storyboard/NN.jpg;
   its camera move is in film.config.json). "c.." ids are title cards.
   vh = how much scrolling the beat takes (100 = one screen). Bigger = slower.
   chapter = which navigation-bar chapter is lit while it plays.
   ===================================================================== */
export type Beat = { id: string; vh: number; chapter: string };

export const timeline: Beat[] = [
  { id: "c_open", vh: 70, chapter: "Intro" },
  // 1 · THE ENTRANCE
  { id: "sb01", vh: 120, chapter: "Intro" }, // threshold
  { id: "sb02", vh: 90, chapter: "Intro" }, // in stride
  { id: "sb03", vh: 110, chapter: "Intro" }, // eye line
  { id: "sb04", vh: 90, chapter: "Intro" }, // the left arc
  // 2 · THE PICKUP
  { id: "sb05", vh: 90, chapter: "Origin" }, // keys
  { id: "sb06", vh: 110, chapter: "Origin" }, // the weight
  { id: "sb07", vh: 110, chapter: "Origin" }, // back to the car
  { id: "sb08", vh: 110, chapter: "Origin" }, // rear bench
  // 3 · THE IGNITION
  { id: "sb09", vh: 110, chapter: "Origin" }, // driver's door
  { id: "sb10", vh: 170, chapter: "Origin" }, // behind the wheel
  { id: "sb11", vh: 240, chapter: "Origin" }, // turn the key: the gauges
  { id: "sb12", vh: 90, chapter: "Missions" }, // short slide
  // 4 · ACROSS THE BAY
  { id: "sb13", vh: 130, chapter: "Missions" }, // clear of the gate
  { id: "sb14", vh: 130, chapter: "Missions" }, // the long curve
  { id: "sb15", vh: 130, chapter: "Missions" }, // open road
  { id: "sb16", vh: 130, chapter: "Missions" }, // the junction
  // 5 · THE DELIVERY
  { id: "sb17", vh: 130, chapter: "Missions" }, // the pier
  { id: "sb18", vh: 140, chapter: "Missions" }, // retrieve the bag
  { id: "sb19", vh: 90, chapter: "Playbook" }, // the last few steps
  { id: "sb20", vh: 330, chapter: "Playbook" }, // change of hands
  // 6 · THE SETUP
  { id: "sb21", vh: 110, chapter: "Arsenal" }, // reflected lights
  { id: "sb22", vh: 220, chapter: "Arsenal" }, // recognition
  { id: "sb23", vh: 60, chapter: "Arsenal" }, // back inside the car
  { id: "sb24", vh: 90, chapter: "Experience" }, // the first siren
  // 7 · THE PURSUIT
  { id: "sb25", vh: 150, chapter: "Experience" }, // the glance
  { id: "sb26", vh: 150, chapter: "Experience" }, // coastal bend
  { id: "sb27", vh: 110, chapter: "Experience" }, // under the beam
  { id: "sb28", vh: 100, chapter: "Experience" }, // toward the towers
  // 8 · THE STOP
  { id: "sb29", vh: 80, chapter: "Contact" }, // road closed
  { id: "sb30", vh: 110, chapter: "Contact" }, // surrounded
  { id: "sb31", vh: 90, chapter: "Contact" }, // out of the car
  // 9 · THE ARREST (no cigarette shots)
  { id: "sb34", vh: 100, chapter: "Contact" }, // two clicks
  { id: "sb36", vh: 190, chapter: "Contact" }, // led away
  { id: "c_final", vh: 160, chapter: "Contact" },
];

/* the navigation bar: number + label, in the order they play */
export const navChapters = ["Origin", "Missions", "Playbook", "Arsenal", "Experience", "Contact"];

export const filmShots: Record<string, Beat> = Object.fromEntries(timeline.map((b) => [b.id, b]));
