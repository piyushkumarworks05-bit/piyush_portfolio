/* =====================================================================
   ALL THE WORDS ON THE SITE LIVE HERE.
   Edit text, links and lists in this file — you never need to touch
   the components. Save the file and the site updates.
   ===================================================================== */

export const profile = {
  name: "Piyush Kumar",
  firstName: "PIYUSH",
  lastName: "KUMAR",
  role: "AI Product Builder · Future AI PM",
  hook: "I don't wait for engineers. I ship with AI.",
  oneLine:
    "I find real problems, write the PRD, and turn it into a live product, usually before anyone's finished debating the idea.",
  lookingFor: "AI PM / Founding PM roles · Bangalore or remote",
  email: "piyushkumar.works05@gmail.com",
  linkedin: "https://www.linkedin.com/in/piyush-kumar-7bbb55217",
  github: "https://github.com/piyushkumarworks05-bit",
  resume: "/resume.pdf",
};

/* Fun lines shown on the loading screen */
export const loadingTips = [
  "TIP: Piyush writes the PRD before the first line of code. Every time.",
  "TIP: Seven products shipped. Zero engineers waited for.",
  "TIP: His salary runs out by the 10th. His ideas don't.",
  "TIP: Hold buttons, hit NITRO, shoot the blockers. Recruiters welcome.",
  "TIP: In a hurry? Hit ⏭ SKIP THE MOVIE for the plain résumé.",
];

/* Big numbers that slam in during "The Bag" scene of the film */
export const filmStats: [string, string][] = [
  ["7", "products shipped"],
  ["4", "live with real users"],
  ["2", "playable prototypes"],
  ["₹0", "AI budget"],
  ["3", "certifications"],
];

export const about = {
  quote: "Engineer by degree. Analyst by training. Builder by obsession.",
  // The three cash stacks that fly out of the bag
  stories: [
    { label: "STACK 01", text: "My friends kept saying “salary aate hi khatam ho jaati hai.”" },
    { label: "STACK 02", text: "A friend ran an entire truck fleet out of an Excel sheet that looked like a crime scene." },
    { label: "STACK 03", text: "JEE students were juggling coaching, three apps and zero sleep." },
  ],
  punchline: "Most people complain. I write a PRD.",
  closing:
    "I'm not a software engineer. I'm the person who finds the problem, makes the hard calls, designs the flow, and ships it with AI. Seven products later, I'm looking for a team that wants a PM who ships.",
};

export type Mission = {
  id: string;
  number: string;
  name: string;
  tagline: string;
  problem: string;
  built: string;
  call: string;
  result: string;
  caption?: string;
  linkLabel: string;
  url?: string; // leave empty to show "coming soon"
  status: "LIVE" | "PROTOTYPE" | "COMING SOON";
};

export const missions: Mission[] = [
  {
    id: "fleet-control",
    number: "01",
    name: "Fleet Control",
    tagline: "Excel was never meant to run a truck company. Somebody had to tell it.",
    problem:
      "Trucks, tyres, spare parts and job cards lived in messy Excel, and drivers swapped tyres between trucks like trading cards.",
    built:
      "A trip and inventory command center with tyre tracking by serial number, per-trip summaries and role-based access.",
    call: "Started by automating his existing Excel, not replacing it. Adoption over ambition.",
    result: "Live demo, built for a real logistics business.",
    linkLabel: "fleet-control-demo.netlify.app",
    url: "https://fleet-control-demo.netlify.app",
    status: "LIVE",
  },
  {
    id: "foundares",
    number: "02",
    name: "FounDares",
    tagline: "Every founder wants to be seen. Now there's a leaderboard for it.",
    problem: "New founders are building great things and nobody's noticing.",
    built: "A pay-to-rank leaderboard. Bid from $9, beat the person above you, own #1.",
    call: "Launched for founders before creators, a smaller crowd with a bigger reason to compete.",
    result: "Live on its own domain with real payments.",
    linkLabel: "foundares.co.uk",
    url: "https://foundares.co.uk",
    status: "LIVE",
  },
  {
    id: "dropoff",
    number: "03",
    name: "dropOff",
    tagline: "Your 1-star reviews are screaming. I built the translator.",
    problem: "Startups don't read their reviews, and their users noticed.",
    built:
      "An engine that pulls Play Store reviews, groups the pain, finds the root cause and ranks fixes, with competitors included.",
    call: "Skipped the giants and built for small startups that can't afford an analyst.",
    result: "Live. Paste any app and get its pain report.",
    linkLabel: "drop-off-mu.vercel.app",
    url: "https://drop-off-mu.vercel.app",
    status: "LIVE",
  },
  {
    id: "offerazi",
    number: "04",
    name: "Offerazi",
    tagline: "Interview prep without five tabs and zero confidence.",
    problem: "Résumé tools, question banks and mock interviews all live in different apps.",
    built:
      "CV + job description + company URL in; a tailored résumé, company brief, likely questions and two video mock rounds with Naisha, an AI interviewer, out.",
    call: "Killed the live interview copilot. Prep, not cheating.",
    result: "Live, and built to prep for my own interviews. If you're reading this, it's working.",
    linkLabel: "offerazi.vercel.app",
    url: "https://offerazi.vercel.app",
    status: "LIVE",
  },
  {
    id: "kivi",
    number: "05",
    name: "Kivi",
    tagline: "Your bank tells you your balance. Kivi tells you the truth.",
    problem: "Gen Z India's salary disappears by the 10th, and budgeting apps respond with a lecture.",
    built:
      "An AI money assistant in a ghunghat with a baddie attitude. She roasts your habits, not your bank balance. Includes a Safe-to-Spend engine, a 40+ screen flow and a full PRD.",
    call: "Zero money movement, read-only. Trust before features.",
    result: "Clickable prototype, shaped by real conversations with Gen Z earners.",
    caption: "Breaking two stereotypes at once: about women, and about money apps.",
    linkLabel: "Play the prototype",
    url: "https://claude.ai/code/artifact/28055aca-3fb6-4941-ad2e-a14383d2f5e3",
    status: "PROTOTYPE",
  },
];

export const sideQuestsIntro = "Because one obsession was never enough.";

export const sideQuests = [
  {
    id: "jee-ai-mentor",
    name: "JEE AI Mentor",
    tagline: "Coaching ends at 8 PM. Doubts don't.",
    detail: "Separate paths for Class 11, Class 12 and droppers.",
    linkLabel: "Play the prototype",
    url: "https://claude.ai/code/artifact/67eeb0f5-0d31-421d-8ef2-152c477d44e8",
  },
  {
    id: "bobi",
    name: "BOBI",
    tagline: "A top-tier consultant, without the consultant's invoice.",
    detail: "Upload any data and get insights, KPIs, dashboards and a deck.",
    linkLabel: "Watch it work (video coming soon)",
    url: "", // TODO: add BOBI video link
  },
];

export const skills = {
  quote: "Not a 10x engineer. A PM with an AI team that never sleeps.",
  categories: [
    { name: "Product", items: "User research, PRDs, flows, prioritisation, GTM, killing my own favourite features" },
    { name: "AI", items: "Prompt design, LLM personas, evals, Gemini and Groq on a ₹0 budget" },
    { name: "Data", items: "SQL, Python, Power BI, Tableau, financial modelling" },
    { name: "Build", items: "Claude Code, Emergent, Bolt, Supabase, Vercel, Netlify" },
    { name: "Design", items: "Figma, Stitch, UX Pilot, strong opinions about glassmorphism" },
    { name: "Certified", items: "McKinsey Forward · Google Project Management · Microsoft Data Analysis & BI" },
  ],
};

export const playbook = {
  quote: "Ideas are cheap. My process isn't.",
  // Each target the visitor shoots reveals one step
  steps: [
    { target: "Imaginary users", step: "Stalk the problem", detail: "Talk to real users, not my imagination." },
    { target: "Half-baked idea", step: "Argue with myself", detail: "Brainstorm until the idea survives." },
    { target: "Vibes-only build", step: "Plan before building", detail: "PRD first, vibes second." },
    { target: "Confusing UX", step: "Design the flow", detail: "If users need a tutorial, I failed." },
    { target: "Quarter-long roadmap", step: "Ship with AI", detail: "MVP in days, not quarters." },
    { target: "Ego", step: "Get roasted", detail: "Real feedback, then cut and iterate." },
  ],
};

export const experience = {
  heading: "Previously, In The Real World",
  quote: "Before I built products, I modelled steel companies and sold edtech. Turns out that's the cheat code.",
  jobs: [
    {
      title: "Founder's Office · Business Development",
      company: "SkillLevel Edutech",
      place: "Bangalore",
      dates: "Apr – Jul 2025",
      points: [
        "Ran a 5-stage funnel at **30% conversion**, bringing in **₹2–2.5L/month**",
        "Signed **15+ institutions**, generating **₹1.8L/month**",
        "Launched **10+ competitions** for **300+ prospects**, cutting **CAC by 25%**",
      ],
    },
    {
      title: "Financial Analyst Intern",
      company: "Tata Steel",
      place: "Jamshedpur",
      dates: "Sep 2024 – Mar 2025",
      points: [
        "Built integrated financial models for a **₹1.4L Cr** company, forecasting **₹2.1L Cr by 2030** to inform **₹15K Cr+** capital allocation",
        "Modelled margin recovery across commodity cycles and **₹51K Cr** peak EBITDA drivers",
        "Presented a valuation showing **5.7× → 13.7× EV/EBITDA** expansion",
      ],
    },
  ],
  caption:
    "Learned how money moves at India's biggest steel company. Then built Kivi to fix how it moves in your wallet.",
};

export const education = {
  school: "Dayananda Sagar College of Engineering",
  degree: "Bachelor of Engineering",
  place: "Bangalore",
  dates: "2020 – 2024",
};

export const contact = {
  heading: "Plot twist: the hero needs a team.",
  text: "Hiring an AI PM who ships? Building something bold? Or just want to roast this portfolio? My inbox is open, and unlike my salary, it doesn't run out by the 10th.",
};

export const credits = [
  { role: "Directed by", name: "Piyush Kumar" },
  { role: "Written by", name: "Piyush Kumar (and a worrying number of prompts)" },
  { role: "Starring", name: "Piyush Kumar as “The Analyst Who Started Shipping”" },
  { role: "Special thanks", name: "Claude, coffee, and one very messy Excel sheet" },
  { role: "Built with", name: "AI" },
];

/* ---------------------------------------------------------------------
   SCENE VIDEOS (optional)
   Made a clip in Google Flow? Put it in /public/scenes/ and write its
   path here, e.g. "/scenes/moving-out.mp4". Leave "" to use the photo
   version. See FLOW_PROMPTS.md for a prompt for each scene.
   --------------------------------------------------------------------- */
export const sceneVideos: Record<string, string> = {
  "moving-out": "",
  "the-bag": "",
  "drift-city": "",
  "the-chase": "",
  showdown: "",
  "rear-view": "",
  "the-end": "",
  "post-credits": "",
};

/* Background music. Drop an mp3 at /public/theme.mp3 (royalty-free or
   your own AI-generated track). It only plays when the visitor turns
   sound on. */
export const musicTrack = "/theme.mp3";
