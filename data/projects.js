/* =========================================================
   CONTENT — projects, showreel, design gallery, build work.
   Edit this file to update the site. No build step needed.

   Rules this file follows (from the improvement blueprint):
   • Only verified information. Anything unconfirmed is marked
     `verify: "..."` in a comment or `pending: true`.
   • Empty fields are simply not shown on the site.
   • Every Google Drive file must be shared as
     "Anyone with the link → Viewer".
   ========================================================= */

const SITE = {
  name: "Sanjay Jakkani",
  url: "https://portfolio-sanjay-alpha.vercel.app/",   // VERIFY: the resume links to portfoliosanjay-tau.vercel.app
  email: "sanjayjaks71@gmail.com",
  phone: "+919398945545",
  phoneLabel: "+91 93989 45545",
  whatsapp: "https://wa.me/919398945545",
  linkedin: "https://www.linkedin.com/in/sanjay-jakkani-0360203a9/",
  github: "https://github.com/sanjayjaks",
  resume: "assets/resume.pdf",      // Creative resume (PDF). Replace the file to update it.
  contactEndpoint: "/api/contact",  // Vercel serverless function in /api/contact.js
  // While true, empty slots (gallery, testimonials) show as labelled
  // "coming soon" placeholders. Set to false to hide them before launch.
  showPlaceholders: true
};

const DRIVE = {
  thumb:  (id, w = 1280) => `https://drive.google.com/thumbnail?id=${id}&sz=w${w}`,
  alt:    (id, w = 1280) => `https://lh3.googleusercontent.com/d/${id}=w${w}`,
  stream: id => `https://drive.google.com/uc?export=download&id=${id}`,
  embed:  id => `https://drive.google.com/file/d/${id}/preview`,
  view:   id => `https://drive.google.com/file/d/${id}/view`,
  folder: id => `https://drive.google.com/embeddedfolderview?id=${id}#grid`,
  folderView: id => `https://drive.google.com/drive/folders/${id}`
};
const YT = {
  thumb: id => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
  embed: id => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`,
  view:  id => `https://youtu.be/${id}`
};

/* ---------- Showreel ----------
   Blueprint target: a dedicated 45–60 s reel.
   Until it exists the strongest current film stands in, and the site says so.
   When the reel is ready: set src + poster (self-hosted MP4 is fastest),
   set interim:false, and fill duration. */
const showreel = {
  title: "Showreel 2026",
  interim: true,
  caption: "Interim reel · AI Tech Explainer: Claude Models",
  src: "",            // e.g. "videos/showreel.mp4"   (5–15 MB H.264 recommended)
  poster: "",         // e.g. "assets/images/showreel.webp"
  drive: "1diFCGfNpIGNV39Yd_DhE_72LA7XbF-Bx",
  duration: ""        // e.g. "01:00"
};

/* ---------- Work ----------
   cats → filters. featured:true → the three cinematic cards.
   Case-study fields (objective, direction, challenge, process, tools,
   deliverables, results) are optional. Leave results null unless the
   numbers or client feedback are real and you have permission. */
const FILTERS = [
  ["all", "All work"],
  ["ai", "AI films"],
  ["commercial", "Commercial"],
  ["documentary", "Documentary"],
  ["motion", "Motion"]
];

const projects = [
  {
    id: "claude-explainer",
    title: "AI Tech Explainer: Claude Models",
    label: "AI film",
    cats: ["ai", "motion"],
    featured: true,
    drive: "1diFCGfNpIGNV39Yd_DhE_72LA7XbF-Bx",
    role: "AI generation · Edit · Sound · Grade",
    summary: "Scripted explainer on Claude models using AI-generated footage and images, with polished post-production.",
    tools: [], deliverables: [], process: [], results: null
  },
  {
    id: "saas-launch",
    title: "AI-Generated SaaS Product Launch",
    label: "Commercial · AI",
    cats: ["ai", "commercial", "motion"],
    featured: true,
    drive: "16GjFI7bSzjBxJd3jRtCn3KTanE7XFJ8I",
    role: "Motion design · AI generation",
    summary: "End-to-end SaaS launch video built with AI video generation and post-production.",
    tools: [], deliverables: [], process: [], results: null
  },
  {
    id: "the-file",
    title: "THE FILE: U.S. Immigration Documentary",
    label: "Documentary",
    cats: ["documentary"],
    featured: true,
    youtube: "TpC8AYh6bq0",
    role: "",                         // TODO: add your role on this film
    summary: "Long-form documentary on the full U.S. immigration journey, from DS-160 to residency, naturalization and the U.S. passport.",
    tools: [], deliverables: [], process: [], results: null
  },
  {
    id: "delhi-to-murthal",
    title: "Delhi to Murthal — Beyond a Highway Stop",
    client: "OneCrest Infra",
    label: "Brand film",
    cats: ["ai", "commercial"],
    pending: true,                    // no video yet → card shows "Video coming soon"
    // VERIFY before launch: your exact contribution and client permission to show this work.
    role: "Script development · Visual direction · AI-assisted production · Editing",
    summary: "A short brand film on Murthal as an integrated retail and hospitality destination.",
    objective: "Communicate the potential of Murthal as an integrated retail and hospitality destination through a short brand film.",
    direction: "Use the familiar weekend drive for a paratha to introduce a larger commercial real estate narrative.",
    challenge: "Balance consumer interest with professional positioning while master planning is underway.",
    process: ["Location visuals", "AI-assisted cinematic sequences", "Structured storytelling", "Typography, editing and music"],
    tools: [], deliverables: [], results: null
  },
  { id: "ai-video-02", title: "AI Generated & Edited Video 02", label: "AI film", cats: ["ai"],
    drive: "1aeP4RIACDsA0La0sO69BTcCCJL6Iszsc", role: "AI generation · Edit · Sound" },
  { id: "supply6", title: "supply6", label: "D2C brand", cats: ["commercial"],
    drive: "1nigDtwtiVxzyDlk2Ei6DwrjHVIAnPgFz", role: "Edit · Motion · Sound" },
  { id: "rocked", title: "rockED", label: "D2C brand", cats: ["commercial"],
    drive: "1cWYOD5sLjmaNqWQOVYGge78lfYqlIZyy", role: "Edit · Motion · Sound" },
  { id: "super-nova", title: "Super Nova", label: "D2C brand", cats: ["commercial"],
    drive: "1LOFcBeeL6ZXIlDDCHRL1KT-KMOgNxfM2", role: "Edit · Motion · Sound" },
  { id: "documentary-edit", title: "Documentary Edit", label: "YouTube long form", cats: ["documentary"],
    drive: "15TFPk32gTTzxp9MFKfXsEaNmdGeSBOE1", role: "Story edit · Color · Sound" },
  { id: "narrative", title: "Narrative & Storytelling", label: "YouTube long form", cats: ["documentary"],
    drive: "1Df1RyytiibgRULIkYHFKqNJjUvN1-Zji", role: "Story edit · Pacing · Sound" },
  { id: "finance-explainer", title: "Finance Explainer", label: "Freelance", cats: ["motion"],
    drive: "1wJYgyFm6567bmSjtBWLOmO32w0AonR15", role: "Edit · Motion graphics · Subtitles",
    summary: "Explainer on insurance and investment." }
];

/* ---------- Design gallery (8–12 pieces) ----------
   id = Google Drive image file ID, or set img:"assets/images/x.webp".
   Empty entries render as placeholders while SITE.showPlaceholders is true. */
const designs = [
  { t: "MAPH26 campaign visual",       tag: "Key visual",      id: "1EyAhpSTzZu43pfZugrjb1ZoDEKV_fB6v" },
  { t: "Arun Khetarpal — PVC carousel", tag: "Social creative", id: "1GZKKlHg8HSpiBiPrRh2WVEcteNeoiFRy" },
  { t: "Brand banner",        tag: "Banner",       id: "", ratio: "16/7" },
  { t: "Social ad",           tag: "Social ad",    id: "", ratio: "4/5" },
  { t: "Poster",              tag: "Poster",       id: "", ratio: "3/4" },
  { t: "AI visual",           tag: "AI visual",    id: "", ratio: "1/1" },
  { t: "YouTube thumbnail",   tag: "Thumbnail",    id: "", ratio: "16/9" },
  { t: "Product visual",      tag: "Product",      id: "", ratio: "4/5" }
];
const carouselFolder = "1LYeaUKmVjNqHM4zIsJvSl30zdFBKwpko";

/* ---------- Build: web development & automation ----------
   Add link/repo/image when ready. Empty values are hidden. */
const buildProjects = [
  { t: "Aligned Aesthetics", status: "Client project",
    d: "Full-stack website for a real client, including admin features.",
    stack: ["Full-stack"], link: "", repo: "", image: "" },
  { t: "BuildScape", status: "Product",
    d: "MERN marketplace with authentication and a service-provider flow.",
    stack: ["MongoDB", "Express", "React", "Node.js"], link: "", repo: "", image: "" },
  { t: "AI resume screening", status: "Tool",
    d: "AI integration applied to screening resumes — software problem-solving with an AI core.",
    stack: ["AI integration"], link: "", repo: "", image: "" },
  { t: "Slack workflow automation", status: "Operations",
    d: "Workflows for brief intake, approvals and delivery hand-offs: trigger → action → outcome.",
    stack: ["Slack Workflow Builder", "Forms", "Approvals"], link: "", repo: "", image: "" },
  { t: "This portfolio", status: "Frontend",
    d: "Hand-coded WebGL hero, variable type, node editor and terminal. Vanilla HTML, CSS and JavaScript.",
    stack: ["HTML", "CSS", "JavaScript", "WebGL"], link: "", repo: "", image: "" },
  { t: "News-to-reel studio", status: "In development",
    d: "Creative production automation that turns news stories into short-form reels.",
    stack: ["In development"], link: "", repo: "", image: "" }
];
