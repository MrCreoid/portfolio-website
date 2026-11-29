/* ============================================================
   Site content. Everything that used to be duplicated markup in index.html
   lives here — add a project by adding an object, not by copying a <div>.
   ▼ marks the spots meant to be edited.
   ============================================================ */
import type { LucideIcon } from "lucide-react";
import { asset } from "@/lib/utils";
/** The tab title at rest. Per-view titles hang off it; so does the metadata. */
export const SITE_TITLE = "Pratyush Garg — Portfolio";
export const VIEWS = ["home", "about", "projects", "achievements", "contact"] as const;
export type View = (typeof VIEWS)[number];
export const NAV: { id: View; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "achievements", label: "Achievements" },
  { id: "contact", label: "Contact" },
];
/** powers the copy button, the mailto form and the email social link */
export const EMAIL = "pratyushgarg527@gmail.com";
export const LINKS = {
  github: "https://github.com/MrCreoid",
  linkedin: "https://www.linkedin.com/in/devpratyushgarg/",
  letterboxd: "https://letterboxd.com/MrCreoid/",
  githubHandle: "github.com/MrCreoid",
  /* Until the PDF is written, every résumé affordance opens LinkedIn — which
     is the same information, kept up to date by somebody other than me. Swap
     this back to `asset("/assets/resume.pdf")` the day the file is filed and
     all four of them (the hero's full stop, the paperclip, the R key, the
     palette row) follow it with no other change. */
  resume: "https://www.linkedin.com/in/devpratyushgarg/",
};
/* Where the page was made. A technical drawing prints its own origin in the
   corner, and this is the one piece of hero chrome that is a measurement
   rather than a flourish — Delhi's actual coordinates. */
export const ORIGIN = {
  lat: "28.7041° N",
  lon: "77.1025° E",
  place: "Delhi, India",
};


/** Day and month only — the year is never needed and never shown. */
export const BIRTHDAY = { day: 27, month: 5 };
export const MARQUEE = [
  "TypeScript",
  "React",
  "Next.js",
  "Python",
  "NumPy",
  "Pandas",
  "C",
  "Firebase",
  "Docker",
];
export const WHAT_I_DO = [
  {
    title: "Building for the web",
    body: "React and TypeScript interfaces, with care for how they move and the details most people skip.",
  },
  {
    title: "Data & Python",
    body: "Cleaning messy datasets and finding what they say, with NumPy and Pandas.",
  },
  {
    title: "Figuring things out",
    body: "C, computer science fundamentals, and whatever the next project needs.",
  },
];
/* "Lines in this site" is `wc -l styles/portfolio.css`, rounded down to the
   nearest hundred so it stays true between commits. The ∞ that closes the row
   is ComboStat in hero.tsx, not an entry here. */
/* Four figures a reader can check against the rest of the site: the projects
   are in PROJECTS, the internship and the year leading Byte Club are both in
   TIMELINE, and the year of study follows from the same entry. Nothing here
   is a joke standing in for a number. */
export const STATS = [
  { count: 3, suffix: "", label: "projects shipped" },
  { count: 1, suffix: "", label: "ML internship" },
  { count: 1, suffix: "yr", label: "leading Byte Club" },
];
/* ---------------- about ---------------- */
export const CHIPS = [
  "B.Tech CS, FoT, University of Delhi",
  "Delhi, India",
  "Open to internships",
];
/* Only milestones that are actually documented — no invented roles or dates.
   Ordered oldest → newest so the section reads as progression, and each entry
   carries what changed, not just what happened. */
export const TIMELINE = [
  {
    date: "2024 — 2025",
    title: "Vice President, Byte Club",
    body: "Ran events and workshops for a year, and spent it convincing people that coding is fun. It worked on at least a few of them.",
  },
  {
    date: "Aug 2025",
    title: "B.Tech Computer Science, University of Delhi",
    body: "Started the degree. The coding habit was already there; college gave it deadlines, a syllabus, and other people who cared about it.",
  },
  {
    date: "Jul 2026",
    title: "Machine Learning Intern, Experion Labs",
    body: "Spent a month doing machine learning outside the classroom. Worked on project-based assignments, worked on client-style tasks, and got a taste of what building in an industry setting actually looks like.",
  },
  {
    date: "Aug 2026",
    title: "Second year of the B.Tech",
    body: "More C, more JavaScript, and more data work with NumPy and Pandas.",
  },
];
/* The skills index. Read as an archive table: a numeral, the entry, one line
   on what it actually means, and a standing. No posters, no reviews — the film
   conceit lives on Letterboxd, not in a competency list. */
export type Skill = { name: string; note: string; status: string };
export const SKILLS: Skill[] = [
  {
    name: "HTML & CSS",
    note: "Grid, flexbox and custom properties, written by hand. That includes the six-thousand-line stylesheet behind this page.",
    status: "daily",
  },
  {
    name: "JavaScript",
    note: "The DOM, async, canvas, and the browser underneath the frameworks. Most of what moves on this site is plain JS.",
    status: "daily",
  },
  {
    name: "TypeScript",
    note: "Every project here is written in it. Mostly it stops me shipping my own typos.",
    status: "building",
  },
  {
    name: "React & Next.js",
    note: "Components, hooks and app-router builds. Spent and Attendance Tracker both run on this stack, so I learned it by needing it.",
    status: "building",
  },
  {
    name: "Python",
    note: "My first language and still the one I reach for when a problem is really a data problem.",
    status: "daily",
  },
  {
    name: "NumPy & Pandas",
    note: "Cleaning up data that arrives in whatever shape it likes, then getting an answer out of it.",
    status: "data",
  },
  {
    name: "C",
    note: "Pointers, memory, and what the machine is actually doing underneath. Humbling, most weeks.",
    status: "learning",
  },
  {
    name: "Git & GitHub",
    note: "Branches, rebases and the occasional merge conflict I brought on myself.",
    status: "daily",
  },
];
export const BEYOND = [
  {
    title: "Cinephile",
    body: "Films and series, rated on",
    link: { label: "Letterboxd", href: LINKS.letterboxd },
  },
  {
    title: "Guitarist",
    body: "Comes out when the bugs start winning.",
  },
  {
    title: "Night owl",
    body: "Most of the good ideas arrive after midnight.",
  },
];
export const FLIP_FACTS = [
  "certified cinephile. movies and series, religiously",
  "plays guitar when the bugs win",
  "the master plan? genuinely figuring it out",
];
/* ---------------- projects ---------------- */
export type Project = {
  id: string;
  kind: string;
  featured?: boolean;
  title: string;
  body: string;
  tags: string[];
  cat: string;
  /** `public/assets/shots/<id>.webp`. Leave it off and the work-index row
   *  carries no image for the trail to throw — better than a 404 per hover. */
  shot?: boolean;
  /** powers the in-site preview window; "#" or empty renders the empty state */
  url: string;
  repo: string;
};
/** ▼▼ add a project by adding an object ▼▼ */
export const PROJECTS: Project[] = [
  {
    id: "mcp-vetter",
    shot: true,
    kind: "featured",
    featured: true,
    title: "MCP Vetting Agent",
    body: "An AI security auditor for AI tools. Hand it a third-party MCP server and it clones the repo, reads the tools it declares, then runs AST rules and Docker-sandboxed probes against it in parallel — findings mapped to the OWASP Agentic Top 10. If the verdict is HIGH it drafts the security issue and then stops, and waits for a person to say yes.",
    tags: ["Python", "TypeScript", "FastMCP", "Docker"],
    cat: "ai",
    url: "https://ui-blond-six.vercel.app/",
    repo: "https://github.com/hemv-857/mcp-vetter-agent",
  },
  {
    id: "portfolio",
    shot: true,
    kind: "project",
    title: "This portfolio",
    body: "The site you're reading. Next.js, TypeScript and a hand-written stylesheet, with a spotlit stage you can switch off with a pull cord, physics toys, and more secrets than it admits to.",
    tags: ["Next.js", "TypeScript", "Tailwind CSS"],
    cat: "web",
    url: asset("/"),
    repo: "https://github.com/MrCreoid/portfolio-website",
  },
  {
    id: "attendance",
    shot: true,
    kind: "project",
    title: "Attendance Tracker",
    body: "An attendance tracker for college students. Set your weekly timetable once, then mark each class as it happens.",
    tags: ["React", "TypeScript", "Tailwind CSS", "Firebase"],
    cat: "web",
    url: "https://mrcreoid.github.io/attendance-tracker/",
    repo: "https://github.com/MrCreoid/attendance-tracker",
  },
];
/* ---------------- achievements ---------------- */
export type Achievement = {
  kind: string;
  title: string;
  issuer: string;
  year: string;
  fallback: LucideIcon;
  featured?: boolean;
  /** drop the file in public/assets and point here (wrapped in asset()) to
   *  make the card open a lightbox */
  image?: string;
};
/** ▼▼ add an entry and the ruled rows come back on their own ▼▼ */
export const ACHIEVEMENTS: Achievement[] = [];
/* ---------------- contact ---------------- */
export const QUICK_CHIPS = [
  {
    label: "internship",
    msg: "Hi Pratyush! I'd like to talk about an internship. ",
  },
  { label: "collab", msg: "Hey! I have an idea we could build together. " },
  {
    label: "just saying hi",
    msg: "Hey Pratyush, just saying hi. Found your site and ",
  },
];
/* ---------------- secret typing game ---------------- */
export const GAME_LINES = [
  'print("hello, recruiter!")',
  'const dream = "genuinely figuring it out";',
  "May the force be with the compiler.",
  "Houston, we have a runtime error.",
  "It's not a bug, it's a plot twist.",
  "while (alive) { code(); chai(); repeat(); }",
  'git commit -m "fixed it for real this time"',
  "Do. Or do not. There is no try {}.",
  "df.groupby('mood').agg({'bugs': 'sum'})",
  "I'll be back. (me, closing the editor at 3 a.m.)",
  /* one real line out of this site's own source — hooks/use-scroll-fx.ts */
  "const half = (track.scrollWidth + gap) / 2;",
];
