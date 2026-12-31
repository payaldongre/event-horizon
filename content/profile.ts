/**
 * Profile facts, links, skills, experience and game station data for Payal.
 * Projects live in `content/projects.ts`. Text shown on the portfolio page (/)
 * lives in `content/page-copy.ts`; game interface text lives in
 * `content/game.ts`.
 */
import { projects } from "@content/projects";

export type { Project } from "@content/projects";
export { projects };

export type BaseId = "origin" | "payload" | "toolkit" | "logbook" | "signal";

export interface SkillGroup {
  number: string;
  title: string;
  summary: string;
  items: string[];
}

export interface ExperienceEntry {
  period: string;
  role: string;
  company: string;
  description: string;
  context?: string;
  companyShort?: string;
  bullets?: string[];
  current?: boolean;
}

export interface SocialLink {
  label: string;
  handle: string;
  href: string;
}

export interface BaseInfo {
  id: BaseId;
  number: string;
  name: string;
  subtitle: string;
  accent: string;
  position: [number, number];
  dockRadius: number;
  colliderRadius: number;
  labelY: number;
  kicker: string;
  panelTitle: string;
  panelTitleEm?: string;
}

export const profile = {
  name: "Payal Dongre",
  fullName: "Payal Rajendra Dongre",
  role: "AI/ML & backend systems",
  location: "Pandharpur, Maharashtra, India",
  email: "payaldongre153@gmail.com",
  availability: "B.Tech CSE student · Expected May 2027",
  responseTime: "Email is the best way to reach me.",
  resumeUrl: "/resume.pdf",
  photoUrl: "/me.jpg",
  heroIntro:
    "Computer Science undergraduate building LLM-powered workflows, backend systems and computer vision solutions. Based in Pandharpur, Maharashtra, India.",
  intro:
    "The portfolio of Payal Dongre, AI/ML and backend builder. Drive a rover across Ares Basin and dock at five bases to explore her work.",
  shortBio:
    "I'm a Computer Science undergraduate building LLM-powered workflows, backend systems and computer vision solutions. I turn practical problems into working AI products, from multi-step policy advisors to real-time detection dashboards.",
  aboutParagraphs: [
    "I am pursuing a B.Tech in Computer Science and Engineering at SKN Sinhgad College of Engineering, Pandharpur. My work sits where AI meets real systems: LangGraph workflows, Bayesian simulations, REST APIs and computer vision pipelines.",
    "I care about tools that are clear, testable and useful. My projects include MetaSociety, a policy simulation lab for a virtual Pandharpur, and an enhanced smart surveillance system for real-time detection and alerts.",
  ],
  quote: "Instead of experimenting on real people, we experiment on a virtual society first.",
  now: "Building MetaSociety and Smart Surveillance, and exploring LLM-powered workflows and policy simulation.",
  facts: [
    { label: "Based", value: "Pandharpur, IN" },
    { label: "Focus", value: "AI/ML + Backend" },
    { label: "Degree", value: "B.Tech CSE '27" },
  ],
  education:
    "B.Tech CSE, SKN Sinhgad College of Engineering (PAH Solapur University) · Expected May 2027 · CGPA 9.38/10",
} as const;

export const bases: BaseInfo[] = [
  {
    id: "origin",
    number: "01",
    name: "ORIGIN",
    subtitle: "About Payal",
    accent: "#FF8A4C",
    position: [-14, 14],
    dockRadius: 5.2,
    colliderRadius: 3.2,
    labelY: 5.9,
    kicker: "Base 01 · About",
    panelTitle: "Computer Science undergraduate.",
    panelTitleEm: "Building AI that works.",
  },
  {
    id: "payload",
    number: "02",
    name: "PAYLOAD",
    subtitle: "Selected work",
    accent: "#FFD166",
    position: [-19, -7],
    dockRadius: 5.4,
    colliderRadius: 3.3,
    labelY: 6.9,
    kicker: "Base 02 · Selected work",
    panelTitle: "Selected work in AI, vision and the web.",
  },
  {
    id: "toolkit",
    number: "03",
    name: "TOOLKIT",
    subtitle: "Capabilities",
    accent: "#6FE7D2",
    position: [0, -20],
    dockRadius: 5.2,
    colliderRadius: 3.2,
    labelY: 6.5,
    kicker: "Base 03 · Capabilities",
    panelTitle: "Tools for AI, data and backend systems.",
  },
  {
    id: "logbook",
    number: "04",
    name: "LOGBOOK",
    subtitle: "Experience",
    accent: "#F5B7D3",
    position: [18, -8.5],
    dockRadius: 5.4,
    colliderRadius: 3.3,
    labelY: 6.2,
    kicker: "Base 04 · Experience",
    panelTitle: "Learning by building.",
  },
  {
    id: "signal",
    number: "05",
    name: "SIGNAL",
    subtitle: "Get in touch",
    accent: "#C9B8FF",
    position: [14, 14],
    dockRadius: 5.4,
    colliderRadius: 3.2,
    labelY: 7.9,
    kicker: "Base 05 · Contact",
    panelTitle: "Let's build something useful together.",
  },
];

export const skillGroups: SkillGroup[] = [
  {
    number: "01",
    title: "Engineering",
    summary: "Backends, APIs and web interfaces that hold together.",
    items: ["Python", "FastAPI", "Flask", "Node.js", "REST APIs", "React.js", "HTML5", "CSS3"],
  },
  {
    number: "02",
    title: "AI & Vision",
    summary: "Models and pipelines for language, vision and behaviour.",
    items: [
      "Machine Learning",
      "Deep Learning",
      "LangGraph",
      "Prompt Engineering",
      "Structured JSON output",
      "OpenCV",
      "YOLOv8",
      "MediaPipe",
    ],
  },
  {
    number: "03",
    title: "Data & Simulation",
    summary: "Turning data into models, dashboards and decisions.",
    items: ["Bayesian Networks", "Causal Inference", "NumPy", "Pandas", "Power BI", "Git", "GitHub"],
  },
];

export const exploring = "LLM-powered policy tools, real-time computer vision and multi-step AI workflows.";

export const experience: ExperienceEntry[] = [
  {
    period: "Jun 2024 — Jul 2024",
    role: "Data Analytics Intern (Virtual)",
    company: "Vodafone Idea — VOIS for Tech Program · AICTE · Connecting Dreams Foundation",
    companyShort: "Vodafone Idea",
    context: "VOIS for Tech Program · AICTE · Connecting Dreams Foundation",
    bullets: [
      "Completed structured training in data analytics and business intelligence tools.",
      "Built a Cryptocurrency Growth Analysis project in Power BI: cleaned and transformed the data, then designed interactive dashboards to show trends and insights.",
    ],
    description:
      "Completed structured training in data analytics and business intelligence tools. Built a Cryptocurrency Growth Analysis project in Power BI: cleaned and transformed the data, then designed interactive dashboards to show trends and insights.",
  },
];

export const socials: SocialLink[] = [
  { label: "GitHub", handle: "@payaldongre", href: "https://github.com/payaldongre" },
  { label: "LinkedIn", handle: "in/payaldongre", href: "https://linkedin.com/in/payaldongre" },
];

/** Core technologies shown in the portfolio About section. */
export const technologies = [
  "Python",
  "FastAPI",
  "Flask",
  "Node.js",
  "React.js",
  "LangGraph",
  "OpenCV",
  "YOLOv8",
  "Pandas",
  "NumPy",
];

export const alsoWorkingWith =
  "Machine Learning, Deep Learning, Bayesian Networks, causal inference, prompt engineering, structured JSON output, MediaPipe, HTML5, CSS3, REST APIs, Git, GitHub, VS Code and Anaconda.";

export function getBase(id: BaseId): BaseInfo {
  const base = bases.find((item) => item.id === id);
  if (!base) {
    throw new Error(`Unknown base: ${id}`);
  }
  return base;
}
