/**
 * Single source of truth for projects.
 *
 * `projects` feeds the featured slides:
 *   - the project carousel on the portfolio page (/)
 *   - the PAYLOAD station in the Mars rover game (/mars)
 *
 * `otherProjects` feeds the card grid below the carousel on / only.
 * Add a new object to `otherProjects` and it appears as a new card.
 *
 * `githubUrl` can be an empty string when a project has no public repo.
 * A "live" icon link appears only when `hostedUrl` is set.
 * The carousel picks a cover from `slug` in ProjectCover.tsx (other slugs get a
 * generic cover). `image` is optional and used only by the game's ProjectArt.
 */
export interface Project {
  slug: string;
  title: string;
  summary: string;
  highlights: string[];
  stack: string[];
  githubUrl: string;
  hostedUrl?: string;
  image?: string;
}

/** A card in the "More projects" grid below the carousel. */
export interface OtherProject {
  slug: string;
  title: string;
  summary: string;
  githubUrl: string;
  hostedUrl?: string;
}

export const projects: Project[] = [
  {
    slug: "metasociety",
    title: "MetaSociety",
    summary:
      "An AI policy advisor and simulation lab: test policies on a virtual Pandharpur before trying them on real people.",
    highlights: [
      "Agent-based population of 98,923 citizens built from Census 2011 totals, with some fields modelled.",
      "Bayesian network with multi-period simulation and a no-policy baseline for comparison.",
      "Policy search with Differential Evolution and NSGA-II, plus external-shock stress tests.",
      "AI policy advisor built with FastAPI and LangGraph to turn goals and town data into policy briefs.",
    ],
    stack: ["Python", "TypeScript", "FastAPI", "LangGraph", "Groq API", "Pandas", "NumPy"],
    githubUrl: "https://github.com/payaldongre/MetaSociety",
  },
  {
    slug: "smart-surveillance",
    title: "Smart Surveillance System",
    summary:
      "Real-time surveillance that detects people and vehicles, reads pose and movement, and raises alerts on a live dashboard.",
    highlights: [
      "Real-time person detection and tracking with YOLOv8 and ByteTrack.",
      "Pose-based behaviour analysis with MediaPipe to flag falls, running and abnormal movement.",
      "Hazardous-object detection and duplicate-suppressed alerts when a dangerous object is near a person.",
      "Flask dashboard and REST APIs for annotated video, statistics, alerts and virtual fence zones.",
    ],
    stack: ["Python", "Flask", "YOLOv8", "MediaPipe", "PyTorch", "OpenCV"],
    githubUrl: "https://github.com/payaldongre/EnhancedSmartSurveillance",
  },
  {
    slug: "ieee-college-website",
    title: "IEEE College Website",
    summary:
      "A responsive website for the IEEE student chapter, built to manage events, news and member activities.",
    highlights: [
      "Responsive site for IEEE student chapter events and member activities.",
      "Dynamic content handling and clear information architecture.",
      "Live deployment over FTP with ongoing hosting updates.",
      "Mobile-friendly layouts tuned for fast page loads.",
    ],
    stack: ["HTML", "CSS", "JavaScript", "PHP", "MySQL"],
    githubUrl: "",
    hostedUrl: "https://ieee.sknscoe.ac.in",
  },
];

/**
 * More projects, shown as a card grid below the carousel.
 * Descriptions come from each repository's README.
 */
export const otherProjects: OtherProject[] = [
  {
    slug: "cin-checker",
    title: "CIN and LLPIN Checker",
    summary:
      "Paste or upload a list of Indian company numbers (CIN) and LLP numbers (LLPIN) and see what each one means: valid or invalid, company or LLP, listed or unlisted, state, year of incorporation and company type. Your list and files stay in your browser, with no login and no backend.",
    githubUrl: "https://github.com/payaldongre/cin-checker",
    hostedUrl: "https://cin-checker-three.vercel.app",
  },
  {
    slug: "uptime-pulse",
    title: "Heartbeat Monitor",
    summary:
      "A dead-man's switch for scheduled jobs. Create a monitor for a cron job, backup or worker, call its private ping URL when the job succeeds, and a live dashboard shows whether the job is up, late or down. The status is calculated from the last ping and the schedule on every read.",
    githubUrl: "https://github.com/payaldongre/uptime-pulse",
    hostedUrl: "https://uptime-pulse-six.vercel.app",
  },
  {
    slug: "keystroke-interception",
    title: "Keystroke Interception",
    summary:
      "An educational security demo of a full attack-and-defense cycle around keystroke interception. An agent captures keystrokes and sends them to a listener, encrypted with AES-256-CBC by default or in plain text for a Wireshark demo, and a detector reports whether the listener is running.",
    githubUrl: "https://github.com/payaldongre/keystroke-interception",
  },
  {
    slug: "deepfake-detection",
    title: "Deepfake Detection",
    summary:
      "A hackathon project: a full-stack web app that detects deepfake videos and images. A FastAPI backend crops the face with OpenCV, runs a trained TensorFlow model and returns a prediction, and a React client uploads files to it.",
    githubUrl: "https://github.com/payaldongre/DeepFakeDetection",
  },
];
