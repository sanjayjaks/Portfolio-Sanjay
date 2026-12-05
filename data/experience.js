/* =========================================================
   CONTENT — experience, education, credibility, testimonials.
   ========================================================= */

// type: "role" (employment / internship) or "freelance"
const jobs = [
  { when: "Dec 2026 – Present", role: "AI Video Creator", org: "OneCrest Infra", place: "Current role", now: true,
    // VERIFY: confirm the exact responsibilities and location for this role.
    points: [
      "Create AI-generated video for the brand with Veo, Kling and Runway, plus Blender × AI visuals.",
      "Build and manage Slack workflows that automate briefs, approvals and hand-offs."
    ] },
  { when: "Aug 2026 – Nov 2026", role: "AI Creative & Multimedia Designer", org: "Netram Defence Foundation", place: "Gurugram · On-site",
    // VERIFY: start month — August or September 2026.
    points: [
      "Led UI/UX design for the SDD project: wireframes, screen layouts and end-to-end user flows.",
      "Produced AI-assisted video, graphics and multimedia with Veo, Runway, Midjourney and Firefly, on brand."
    ] },
  { when: "Aug 2026 – Sep 2026", role: "AI Dubbing Artist & Video Editor", org: "Aview International", place: "Toronto, Canada · Remote",
    points: [
      "Produced AI-assisted multilingual videos, handling voice localization, audio synchronization and end-to-end editing."
    ] },
  { when: "Mar 2026 – Jul 2026", role: "Video Editor", org: "Yellowred Photography", place: "Hyderabad · On-site",
    points: ["Edited professional client films with a focus on cinematic storytelling and visual quality, delivered on client timelines."] },
  { when: "Jan 2026 – Mar 2026", role: "Video Editor Intern", org: "Protrainy", place: "Remote",
    points: ["Edited product marketing videos with the product team, delivering every asset on schedule with consistent branding."] },
  { when: "Sep 2025 – Dec 2025", role: "Video Editor & Content Writer Intern", org: "Dragon's Perception", place: "Remote",
    points: [
      "Researched, scripted and edited 30–90s short-form and long-form videos for Indian youth audiences with strong hooks.",
      "Handled motion graphics, subtitles, sound cleanup and color correction to spec and deadline."
    ] },
  { when: "Jul 2024 – May 2026", role: "Video Editor", org: "Hacnic Club, MLR Institute of Technology", place: "Hyderabad",
    points: ["Produced event highlight reels and Instagram/YouTube reels with subtitles, transitions and effects under tight deadlines."] },
  { when: "2024 – Present", role: "Freelance Video Editor & Event Specialist", org: "Self-employed", place: "Hyderabad / Remote", type: "freelance",
    points: [
      "Delivered promotional and educational videos for clients in India, the UAE, Canada and Africa.",
      "Shot and edited event recaps with synced music and overlays."
    ] },
  { when: "Dates to be confirmed", role: "Software Engineering Intern", org: "Hertzworkz", place: "Details to be added", pending: true,
    // TODO: add dates, location and 1–2 bullet points.
    points: [] }
];

const education = [
  "<b>B.Tech, Computer Science &amp; Engineering</b> — MLR Institute of Technology, 2022 – 2026",
  "Adobe Premiere Pro Certification (Udemy)"
];

// Credibility strip — verifiable facts only.
const proof = [
  { big: "2+", label: "Years of creative experience" },
  { big: "4", label: "Market regions — India, UAE, Canada, Africa" },
  { big: "2024", label: "Freelancing since" },
  { big: "Creative + Code", label: "Film craft and a Computer Science degree", wide: true }
];
// Employers (not clients). Logos only with permission.
const employers = ["OneCrest Infra", "Aview International", "Netram Defence Foundation", "Protrainy"];

/* Testimonials — genuine and attributed only. Never invent these.
   Example: { quote: "...", name: "Full name", role: "Role", org: "Company" } */
const testimonials = [];
