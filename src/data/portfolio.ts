// src/data/portfolio.ts
// Single source of truth for all site content.
// Extracted from Rupam_Mahato_IIT_Kharagpur_Tech.pdf + _Product.pdf (Dec 2026).
// TODO fields are marked — fill before launch. A value of "TODO" renders a placeholder;
// an optional field that is absent (e.g. no `live` link) is simply not shown.
// `node scripts/list-todos.ts` lists every remaining TODO.

export const profile = {
  name: "Rupam Mahato",
  alias: "DarkKnight",
  roles: [
    "Full Stack Developer",
    "Backend & AI Engineer",
    "Founding Engineer",
    "Aspiring Product Manager",
  ],
  // One-liner (approved 2026-12-16)
  oneLiner:
    "I build the backend, the AI and the product behind it, from RAG pipelines and SLA engines to the unit economics that keep them alive.",
  location: "Jamshedpur · IIT Kharagpur",
  email: "rupammahato593@gmail.com",
  contactForm: "https://formspree.io/f/mdezdekg", // Formspree endpoint (9.2); public in the HTML anyway
  resumes: {
    tech: "https://drive.google.com/file/d/1kZjDYSPWgXuaxUoIqsTbVDlVQ_pSzC_2/view?usp=sharing",
  },
};

// ---------- About (Wayne File) ----------
// Written only from facts elsewhere in this file (approved 2026-12-16).
export const about = {
  wayne: {
    label: "Bruce Wayne",
    intro:
      "Dual-degree student at IIT Kharagpur, from Jamshedpur. I build full-stack products, backend systems and AI pipelines, and I care about the product decisions behind them.",
  },
  batman: {
    label: "Batman",
    intro: [
      "An engineer with a product brain: backends, RAG pipelines, SLA engines, and the unit economics that keep them alive.",
      "Founding engineer at Zyke, where one live trend became 9 posts in 4 minutes at $0.05 a generation.",
      "Led Megalith's 65+ member core team across 14 states and 90+ colleges, and founded DataQuest along the way.",
      "After dark: competitive programming as DarkKnight05 on Codeforces and DarkKnight_05 on LeetCode.",
    ],
  },
};

// ---------- UI copy ----------
// Section titles and shared labels (approved 2026-12-16). New keys added later should be marked DRAFT until approved.
export const ui = {
  // Browser tab and search-result title (keep under ~60 chars). The description is profile.oneLiner.
  // url: the canonical address (D11); link previews, the sitemap and robots.txt are built from it (11.8).
  // ogImageAlt: describes public/og.jpg, the link-preview card (approved 2026-12-16).
  meta: {
    title: "Rupam Mahato | Full Stack & AI Engineer, Aspiring PM",
    url: "https://rupam-mahato-portfolio.vercel.app/",
    ogImageAlt: "Rupam Mahato, Full Stack & AI Engineer, Aspiring PM: a yellow bat emblem over a rainy night skyline with the bat-signal in the clouds.",
  },
  skipLink: "Skip to content",
  hero: {
    rolesLabel: "Roles", // screen-reader prefix for the cycling roles (2.2)
    scrollCue: "Scroll", // link to the next section (2.2)
  },
  sections: {
    // nav: the short label in the site header (2.10a)
    hero: { title: "Gotham Rooftop", kicker: "Home", nav: "Home" },
    about: { title: "The Wayne File", kicker: "About", nav: "About" },
    experience: { title: "Case Files", kicker: "Experience", nav: "Experience" },
    projects: { title: "The Batcomputer", kicker: "Projects", nav: "Projects" },
    skills: { title: "Utility Belt", kicker: "Skills", nav: "Skills" },
    trophies: { title: "Trophy Room", kicker: "Leadership & Achievements", nav: "Trophies" },
    rogues: { title: "Rogues Gallery", kicker: "Profiles", nav: "Profiles" },
    contact: { title: "Light the Signal", kicker: "Contact", nav: "Contact" },
  },
  about: {
    fileLabel: "Classified · Personnel file", // dossier header (2.3)
    stamp: "Classified", // rubber stamp on the dossier (8.1), decorative: the file label already says it
    toggle: "Batman mode", // accessible name of the Wayne ⇄ Batman switch (2.3)
    location: "Base",
    education: "Education",
    coursework: "Coursework",
    courseworkGroups: { computerScience: "Computer science", mathematics: "Mathematics" },
    alias: "Alias",
    handles: "Handles",
    counters: "By the numbers",
  },
  caseFile: {
    internship: "Case file", // card kicker (2.4)
    founding: "Wayne Enterprises R&D", // kicker on the founding-engineer card (2.4)
    objective: "Objective",
    productAngle: "Product angle", // <details> summary (2.4)
    stack: "Stack", // accessible name of the logo list
  },
  projects: {
    live: "Live", // link labels (2.6)
    github: "GitHub",
    screenshot: "screenshot", // alt text suffix: "<title>: screenshot"
    stats: "Key numbers",
    stack: "Stack",
    open: "Open", // Batcomputer mirror buttons: "Open <title>" (4.4)
    back: "Back to all screens", // leaves the close-up of a screen (4.4)
  },
  skills: {
    tabs: "Skill categories", // accessible name of the tab strip (2.7)
    pouchOpen: "pouch open:", // live announcement when the belt opens a pouch: "<category> pouch open: <skills>" (6.4)
  },
  trophies: {
    stats: "Key numbers", // accessible name of each trophy's numbers (2.8)
    show: "Light the case:", // hidden mirror button for each 3D display case, before its title (7.3)
    cases: "Display cases", // accessible name of the mirror buttons' group (7.3)
  },
  rogues: {
    wanted: "Wanted", // poster headline (2.9)
    alias: "a.k.a.", // before the platform name on the poster
    flip: "Flip", // flip button; its accessible name is "Flip: <villain>"
    stats: "Live stats",
    noStats: "—", // without JavaScript (the prerender): stats load after hydration (8.5)
    loading: "Loading live stats", // accessible name of the skeleton while stats load (8.5)
    signalLost: "Signal lost", // a stats source that failed: the poster keeps just its link (8.5)
    repos: "repos",
    stars: "stars",
    followers: "followers",
    contributions: "contributions in the last year",
    solved: "solved",
    difficulty: { easy: "Easy", medium: "Medium", hard: "Hard" },
    rating: "rating",
    ratingHistory: "Rating history", // sparkline's accessible name, followed by "<first> → <last>, <n> contests"
    contests: "contests",
    visit: "View profile",
  },
  contact: {
    intro: "Got a case that needs cracking? Light the signal and I'll be there.", // (2.10)
    signal: "Light the Signal", // the signal button (animated in 9.1)
    email: "Email",
    resumes: "Résumé",
    resumeTech: "Tech résumé",
    profiles: "Profiles",
    credits: "Credits", // before the CC-BY asset list in the footer
    form: {
      name: "Name",
      email: "Email",
      message: "Message",
      submit: "Send",
      pending: "The form opens soon.", // shown while profile.contactForm is TODO (until 9.2)
      // DRAFT: submission states (9.2). The error line is followed by your email address as a link.
      sending: "Sending…",
      sent: "Signal received. I'll get back to you soon.",
      error: "That didn't go through. Email me instead:",
    },
  },
  nav: {
    label: "Sections", // accessible name of the site navigation (2.10a)
    open: "Menu", // phone/tablet menu button
    close: "Close menu",
    sound: "Rain and thunder sound", // sound toggle's accessible name and tooltip; its pressed state says on/off (10.4)
  },
  newTab: "opens in a new tab", // screen-reader suffix on external links (2.1)
  placeholder: {
    redacted: "Classified",
    screenReader: "Not yet available",
    noSignal: "No signal", // project screen placeholder status line (1.19)
  },
  // Boot-sequence loader lines (10.1; approved 2026-12-16). The first shows at once, the middle ones once the page is interactive,
  // the last when the hero scene draws its first frame.
  // The Konami easter egg's message (10.6; approved 2026-12-16), shown with the bat swarm, or alone under reduced motion.
  easterEgg: {
    toast: "Signal received. Gotham sleeps a little easier tonight.",
  },
  boot: {
    lines: ["BATCOMPUTER // cold boot", "Mounting case archive", "Patching into the Gotham grid", "Signal online"],
  },
};

export const education = [
  {
    year: "2027",
    degree:
      "Dual Degree (5Y): B.Tech (Hons.) Civil Engineering + M.Tech Environmental Engineering & Management",
    institute: "IIT Kharagpur",
  },
  { year: "2022", degree: "AISSCE (Class XII)", institute: "DAV Public School, Bistupur, Jamshedpur", score: "95%" },
  { year: "2020", degree: "AISSE (Class X)", institute: "DAV Public School, Bistupur, Jamshedpur", score: "93.6%" },
];

export const coursework = {
  computerScience: ["Data Structures & Algorithms", "OOP", "Databases", "Operating Systems"],
  mathematics: [
    "Advanced Calculus",
    "Linear Algebra, Numerical & Complex Analysis",
    "Non-Linear Programming",
    "Probability & Statistics",
  ],
};

// ---------- Experience (Case Files) ----------
export type CaseFile = {
  id: string;
  company: string;
  role: string;
  period: string;
  type: "internship" | "founding";
  objective: string;
  bullets: string[];
  productAngle?: string[]; // extra product-flavoured bullets (from Product resume)
  stack: string[]; // icon slugs (see skills)
  headlineStat?: { value: string; label: string };
};

export const experience: CaseFile[] = [
  {
    id: "neosophical",
    company: "Neosophical Labs",
    role: "Full Stack Developer Intern",
    period: "May 2026 – Jul 2026",
    type: "internship",
    objective:
      "Shipped agentic marketing digests plus SLA tracking, payroll journal reporting & HMRC fixes on a UK bureau platform.",
    bullets: [
      "Shipped a Telegram bot orchestrating Codex & Hermes agents into daily GA4, Ads & Meta digests of user cohorts, now steering ad spend.",
      "Built a UK payroll bureau SLA engine from scratch: task state machine, working-day-aware nightly scan, tiered alert escalation, audit trail.",
      "Audited the engine behind every payslip against a 30-section BRD & HMRC rules, fixing four pro-rata, rounding & back-pay defects.",
    ],
    stack: ["typescript", "nodedotjs", "telegram", "googleanalytics", "googleads", "meta", "openai"],
    headlineStat: { value: "30-section", label: "BRD audited" },
  },
  {
    id: "datsol",
    company: "Datsol Solutions | Posterity Consulting",
    role: "Full Stack Developer Intern",
    period: "Nov 2025 – May 2026",
    type: "internship",
    objective:
      "Sole author of the hiring pipeline & org-hierarchy access control, plus MindMap analytics, on a 360-feedback HR platform.",
    bullets: [
      "Solely built the hiring module across both repos: token-gated portal, signed expiring links, scoped rate limiters & its Sheets sync.",
      "Built the BFS org-hierarchy resolver gating 13 routes across 4 modules, walking polymorphic manager refs by ObjectId, object or email.",
      "Parsed nested Excel IF/AND formulas into scoring intervals behind a 10-min OneDrive sync, plotted on a hand-rolled D3 treemap.",
    ],
    stack: ["nodedotjs", "express", "mongodb", "react", "d3", "googlesheets"],
    headlineStat: { value: "13", label: "routes gated" },
  },
  {
    id: "10x",
    company: "10X Analysts",
    role: "Backend Engineering Intern",
    period: "May 2025 – Jul 2025",
    type: "internship",
    objective:
      "Backend & AI-platform work on a multi-tenant LLM equity-research product: RAG corpus APIs & the FastAPI/Next.js proxy layer.",
    bullets: [
      "Owned the knowledge-base APIs backing a pgvector RAG corpus, routing uploads to a Cloud Tasks worker for async chunking & embedding.",
      "Isolated each tenant's RAG corpus behind an owner/public/shared access model gating retrieval & Neo4j knowledge-graph reads per user.",
      "Rebuilt cross-origin session auth across all 95 endpoints of a LlamaIndex/OpenAI service by deriving NextAuth's HKDF key to decrypt JWEs.",
    ],
    stack: ["fastapi", "python", "nextdotjs", "postgresql", "neo4j", "googlecloud", "openai"],
    headlineStat: { value: "95", label: "endpoints secured" },
  },
  {
    id: "zyke",
    company: "Zyke — Automate Social Media Content",
    role: "Founding Engineer",
    period: "Oct 2024 – Jan 2025",
    type: "founding",
    objective: "Built an AI content engine that turns live trends into on-brand posts.",
    bullets: [
      "Metered per-request AI spend across 7 providers, modeling each pricing scheme so a generation debits a USD balance at $0.05 a post.",
      "Turned one live trend into 3 ideas, 9 posts and 13 images in 4 minutes: trends ranked per brand voice by o1-mini, then FLUX 1.1 Pro at 4x.",
      "Built the async onboarding crawler that learned 4 brand voices from a URL alone: semaphore-bounded concurrency, Retry-After backoff.",
    ],
    productAngle: [
      "Held unit cost to $0.05 a generation to protect gross margin.",
      "Cut onboarding to a single URL, with no setup form for new users.",
      "Ran paid image generation only on ideas that matched the brand.",
    ],
    stack: ["python", "openai", "fastapi", "postgresql"],
    headlineStat: { value: "4 min", label: "trend → 9 posts" },
  },
];

// ---------- Projects (Batcomputer) ----------
export type Project = {
  id: string;
  title: string;
  context: string;
  period: string;
  tagline: string;
  bullets: string[];
  stats: { value: string; label: string }[];
  stack: string[];
  screenshot: string; // /screens/<id>.webp
  live?: string;
  github?: string;
};

export const projects: Project[] = [
  {
    id: "consistent-hashing-lb",
    title: "Consistent Hashing Load Balancer",
    context: "Self-Project",
    period: "May 2026 – Jun 2026",
    tagline: "A load balancer built from scratch on a consistent-hash ring, with health checks and replicas.",
    bullets: [
      "Diagnosed a proxy regression by benchmarking direct vs proxied load: one keep-alive agent cut latency 2,459ms → 1.6ms, errors 3.7% → 0.",
      "Engineered the ring from scratch: 32-bit MD5 keyspace, O(log R) binary-search lookup, remapping 19.66% of keys on failure vs ~80% naive.",
      "Evicted backends after 3 failed health polls & re-added on recovery; ran 2 coordinator-free LB replicas behind nginx via Docker Compose.",
    ],
    stats: [
      { value: "1.6ms", label: "latency (from 2,459ms)" },
      { value: "19.66%", label: "keys remapped on failure" },
      { value: "0%", label: "errors (from 3.7%)" },
    ],
    stack: ["nodedotjs", "docker", "nginx"],
    screenshot: "/screens/consistent-hashing-lb.webp",
    live: "https://load-balancer-khaki.vercel.app/",
    github: "https://github.com/rupammahato/load-balancer",
  },
  {
    id: "megalith-website",
    title: "Megalith Website",
    context: "IIT Kharagpur",
    period: "Nov 2024 – Mar 2025",
    tagline: "The official site for India's largest civil engineering technical fest.",
    bullets: [
      "Launched a Next.js/TypeScript site: 42.7% YoY user growth, 5K+ concurrent users, 99.2% uptime.",
      "Engineered JWT/bcrypt role-based auth gating admin & organizer routes, swapping in jose where Edge runtime blocks Node crypto.",
      "Built a Recharts admin dashboard on Mongo aggregations to automate Razorpay orders, pdf-lib certificates and Nodemailer mail delivery.",
    ],
    stats: [
      { value: "5K+", label: "concurrent users" },
      { value: "99.2%", label: "uptime" },
      { value: "+42.7%", label: "YoY users" },
    ],
    stack: ["nextdotjs", "typescript", "mongodb", "jsonwebtokens", "razorpay"],
    screenshot: "/screens/megalith-website.webp",
    live: "https://megalith.co.in/",
  },
  {
    id: "membition-chatbot",
    title: "Membition Chatbot",
    context: "NGO Platform",
    period: "Aug 2024 – Sep 2024",
    tagline: "Takes a nonprofit from an intake form and one PDF to a live hosted chatbot.",
    bullets: [
      "Shipped a 3-service platform taking a nonprofit from a 7-step intake form and one PDF to a live hosted chatbot in a single request.",
      "Gave every nonprofit its own Pinecone index, chunking PDFs at 2,000 chars with 100 overlap, upserting embeddings in batches of 100.",
      "Scoped the gpt-4o-mini prompt to nonprofit context with 13 rules, refusing off-topic queries with each org's own fallback message.",
    ],
    stats: [
      { value: "1", label: "request to go live" },
      { value: "13", label: "guardrail rules" },
      { value: "3", label: "services" },
    ],
    stack: ["python", "openai", "pinecone", "langchain"],
    screenshot: "/screens/membition-chatbot.webp", // TODO
    github: "TODO",
  },
];

// ---------- Skills (Utility Belt) — union of Tech + Product resumes ----------
// slug = Simple Icons slug where available; verify at build, fall back to Devicon/react-icons.
export const skills: Record<string, { name: string; slug: string }[]> = {
  Languages: [
    { name: "Python", slug: "python" },
    { name: "C++", slug: "cplusplus" },
    { name: "JavaScript", slug: "javascript" },
    { name: "TypeScript", slug: "typescript" },
    { name: "SQL", slug: "sql" }, // no brand logo → custom glyph
  ],
  Frontend: [
    { name: "Next.js", slug: "nextdotjs" },
    { name: "React", slug: "react" },
    { name: "Redux", slug: "redux" },
    { name: "Tailwind CSS", slug: "tailwindcss" },
    { name: "D3.js", slug: "d3" },
    { name: "Recharts", slug: "recharts" }, // no brand logo → custom glyph
  ],
  Backend: [
    { name: "Node.js", slug: "nodedotjs" },
    { name: "Express", slug: "express" },
    { name: "FastAPI", slug: "fastapi" },
    { name: "Django", slug: "django" },
    { name: "Flask", slug: "flask" },
    { name: "REST APIs", slug: "openapiinitiative" },
  ],
  Databases: [
    { name: "PostgreSQL", slug: "postgresql" },
    { name: "MongoDB", slug: "mongodb" },
    { name: "pgvector", slug: "postgresql" },
    { name: "Pinecone", slug: "pinecone" }, // custom glyph (not in Simple Icons or Devicon)
    { name: "Neo4j", slug: "neo4j" },
  ],
  "Cloud & DevOps": [
    { name: "AWS", slug: "amazonwebservices" }, // use Devicon
    { name: "GCP", slug: "googlecloud" },
    { name: "Docker", slug: "docker" },
    { name: "Nginx", slug: "nginx" },
    { name: "GitHub Actions", slug: "githubactions" },
  ],
  "AI / ML": [
    { name: "OpenAI API", slug: "openai" },
    { name: "LangChain", slug: "langchain" },
    { name: "LangGraph", slug: "langgraph" },
    { name: "LlamaIndex", slug: "llamaindex" }, // custom glyph (not in Simple Icons or Devicon)
    { name: "RAG", slug: "rag" }, // concept → custom glyph
  ],
  "Data & Analytics": [
    { name: "pandas", slug: "pandas" },
    { name: "NumPy", slug: "numpy" },
    { name: "Excel", slug: "microsoftexcel" }, // custom glyph (not in Simple Icons or Devicon)
    { name: "PostHog", slug: "posthog" },
    { name: "Google Analytics 4", slug: "googleanalytics" },
    { name: "Microsoft Clarity", slug: "microsoftclarity" }, // custom glyph (not in Simple Icons or Devicon)
    { name: "Google Ads", slug: "googleads" },
    { name: "Meta Ads", slug: "meta" },
  ],
  "Product & Design": [
    { name: "Figma", slug: "figma" },
    { name: "Notion", slug: "notion" },
    { name: "Wireframing", slug: "wireframing" }, // concept → custom glyph
    { name: "User Flows", slug: "userflows" }, // concept → custom glyph
    { name: "BRD Authoring", slug: "brd" }, // concept → custom glyph
    { name: "Requirements Traceability", slug: "traceability" }, // concept → custom glyph
    { name: "Unit-Economics Modeling", slug: "uniteconomics" }, // concept → custom glyph
  ],
  "Tools & Auth": [
    { name: "Git", slug: "git" },
    { name: "Postman", slug: "postman" },
    { name: "JWT", slug: "jsonwebtokens" },
    { name: "OAuth 2.0", slug: "oauth" }, // custom glyph
    { name: "bcrypt", slug: "bcrypt" }, // custom glyph
  ],
};

// ---------- Trophy Room ----------
export type Trophy = {
  id: string;
  title: string;
  role: string;
  period: string; // may be "" (hidden)
  story: string;
  bullets: string[];
  stats: { value: string; label: string }[];
  kind: "cup" | "shield" | "medal" | "star"; // the original abstract trophy in its 3D case (7.2)
};

export const trophies: Trophy[] = [
  {
    id: "megalith",
    kind: "shield",
    title: "Megalith, IIT Kharagpur",
    role: "Steering Committee Member · Core Team Head",
    period: "Jun 2023 – Apr 2026",
    story: "India's largest civil engineering technical fest.",
    bullets: [
      "Directed a 65+ member team running college outreach across 14 states, lifting participation 130% YoY across 90+ colleges.",
      "Managed INR 2.1M in sponsorship, logistics and marketing across 11+ events and workshops.",
    ],
    stats: [
      { value: "65+", label: "team" },
      { value: "₹2.1M", label: "budget" },
      { value: "+130%", label: "YoY" },
      { value: "14", label: "states" },
    ],
  },
  {
    id: "dataquest",
    kind: "star",
    title: "DataQuest — National Data Science Hackathon",
    role: "Founder & Lead",
    period: "Megalith",
    story: "Took a new format from proposal to a nationwide hackathon and opened a data-science track at a civil engineering fest.",
    bullets: ["150+ colleges, 1,400+ submissions, 45K+ student reach in its first edition."],
    stats: [
      { value: "150+", label: "colleges" },
      { value: "1,400+", label: "submissions" },
      { value: "45K+", label: "reach" },
    ],
  },
  {
    id: "iitb-action-plan",
    kind: "medal",
    title: "IIT Bombay Action Plan 2024",
    role: "Finalist",
    period: "2024",
    story: "Pitched a social innovation business model to a panel of industry investors.",
    bullets: [],
    stats: [],
  },
  {
    id: "hero-colabs",
    kind: "cup",
    title: "Hero CoLabs Design Challenge 5.0",
    role: "2nd Runner-Up",
    period: "",
    story: "Placed among 4,734 registrants for high-fidelity prototyping and design execution.",
    bullets: [],
    stats: [{ value: "4,734", label: "registrants" }],
  },
];

// ---------- Rogues Gallery ----------
export type Profile = {
  platform: string;
  villain: string;
  handle: string;
  url: string;
  slug: string;
  stats?: "github" | "leetcode" | "codeforces"; // which /api/stats/* endpoint feeds the poster's back (8.5); none: link only
  poster?: { src: string; alt: string }; // public/posters/<villain>.webp, drawn in the styleguide (1.26–1.29); none: placeholder
};

export const profiles: Profile[] = [
  { platform: "GitHub", villain: "Joker", handle: "rupammahato", url: "https://github.com/rupammahato", slug: "github", stats: "github", poster: { src: "/posters/joker.webp", alt: "Aged wanted poster: a cracked joker playing card with a jester's cap and a wide red grin." } }, // poster alt text approved 2026-12-16
  { platform: "LeetCode", villain: "Riddler", handle: "DarkKnight_05", url: "https://leetcode.com/u/DarkKnight_05/", slug: "leetcode", stats: "leetcode", poster: { src: "/posters/riddler.webp", alt: "Aged wanted poster: a green question mark spray-painted on a brick wall, dripping, beside an evidence marker." } }, // poster alt text approved 2026-12-16
  { platform: "Codeforces", villain: "Two-Face", handle: "DarkKnight05", url: "https://codeforces.com/profile/DarkKnight05", slug: "codeforces", stats: "codeforces", poster: { src: "/posters/two-face.webp", alt: "Aged wanted poster: a coin with a pair of scales, one half clean and the other burnt and gouged, beside a spent match." } }, // poster alt text approved 2026-12-16
  { platform: "LinkedIn", villain: "Penguin", handle: "rupammahato", url: "https://www.linkedin.com/in/rupammahato/", slug: "linkedin", poster: { src: "/posters/penguin.webp", alt: "Aged wanted poster: an open black umbrella in the rain under a street lamp, a cracked monocle hanging from its handle on a chain." } }, // icon via react-icons/Devicon; poster alt text approved 2026-12-16
];

// ---------- Asset credits ----------
// One entry per CC-BY asset (CC0 needs none); the footer lists them. Empty: every asset so far is original.
export type Credit = { asset: string; author: string; license: string; url: string };

export const credits: Credit[] = [];

// ---------- Hero / About counters ----------
export type Counter = { value: number; suffix: string; label: string };

export const counters: Counter[] = [
  { value: 3, suffix: "", label: "Internships" },
  { value: 1, suffix: "", label: "Startup (Founding Engineer)" },
  { value: 90, suffix: "+", label: "Colleges reached (Megalith)" },
  { value: 45, suffix: "K+", label: "Students reached (DataQuest)" },
];
