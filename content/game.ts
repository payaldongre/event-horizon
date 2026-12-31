/**
 * Text shown by the Mars rover game interface (intro, HUD, panels, labels).
 * Station names and prose live in content/profile.ts; projects live in
 * content/projects.ts.
 */
export const gameCopy = {
  brandMark: "PD",
  viewSwitch: {
    game: "Mars game",
    portfolio: "Portfolio",
  },
  shell: {
    loading: "Warming up the engines…",
    skip: "Skip to the portfolio",
    sceneError: "The 3D view could not start on this device.",
    openPortfolio: "Open the space portfolio",
    dockedAnnouncement: (name: string) => `Docked at ${name}. Info panel open.`,
    noscript: "This portfolio uses JavaScript for the 3D rover drive.",
  },
  intro: {
    brandSub: "Field notes / Mars",
    eyebrow: "Interactive portfolio · 2026",
    title: "Field notes",
    titleEm: "from Mars.",
    start: "Start the engine",
    openPortfolio: "Open the space portfolio",
    facts: [
      { label: "Docking points", value: "05" },
      { label: "Estimated drive", value: "~3 min" },
      { label: "Controls", value: "Keys + touch" },
    ],
    foot: "Ares Basin · Sol 041",
    hint: "No audio. Just dust, buttons and a small rover.",
  },
  hud: {
    minimap: {
      label: "Site map of Ares Basin",
      title: "Site map",
      scale: "Ares Basin",
      svgLabel: "Five bases around Ares Basin with the rover's live position",
      you: "You",
      open: "Open",
      docked: "Docked",
    },
    basesToGo: (done: number, total: number) => `${done} of ${total} bases to go`,
    complete: "Expedition complete",
    objective: {
      label: "Next docking point",
      next: "Next dock",
      route: "Route",
      allDocked: "All five bases docked",
      dotsLabel: (done: number, total: number) => `${done} of ${total} bases docked`,
      dotTitle: (number: string, name: string, docked: boolean) =>
        `${number} ${name}${docked ? " — docked" : ""}`,
    },
    telemetry: {
      label: "Rover telemetry",
      speed: "Speed",
      unit: "KM/H",
      heading: "Heading",
      position: "Position",
      coords: "X +0.0 · Z +20.0",
      initialSpeed: "00",
      initialHeading: "N",
    },
    keys: {
      drive: "drive",
      boost: "boost",
      hint: "Drive through a glowing ring to dock",
    },
    nextBase: (number: string, name: string) => `${number} · ${name}`,
  },
  rotate: {
    title: "Rotate your phone to play",
    body: "Turn your phone sideways to drive the rover across Mars.",
    fullscreen: "Go fullscreen",
    back: "Back to the portfolio",
  },
  touch: {
    label: "Touch driving controls",
    hint: "Drag to drive",
    joystick:
      "Joystick. Drag up to go forward, down to reverse, left and right to steer.",
    boostLabel: "Hold to boost",
    boost: "Boost",
    hold: "Hold",
    look: "Drag to look",
    lookLabel: "Drag to look around. Drag left or right to turn the view, up or down to tilt it.",
  },
  panel: {
    closeLabel: "Close panel and keep driving",
    techStackLabel: "Tech stack",
    skillsLabel: (title: string) => `${title} skills`,
    origin: {
      currently: "Currently",
    },
    payload: {
      lead: "Selected projects across AI, computer vision and the web. Each one began with a practical problem.",
      viewOnGitHub: "View on GitHub",
      liveDemo: "Live demo",
    },
    toolkit: {
      lead: "I work across three connected areas. Most projects need a mix of all three.",
      noteLabel: "Now exploring",
    },
    logbook: {
      lead: "Where I have learned to turn data into clear decisions.",
      nowBadge: "Now",
    },
    signal: {
      lead: "Have a project, a role or an idea worth testing? I would like to hear about it.",
      contactLabel: "Start a conversation",
      sendEmail: "Send an email",
      copyAddress: "Copy address",
      copied: "Copied",
      downloadResume: "Download resume",
      elsewhere: "Elsewhere",
      plainPrefix: "Prefer a quiet page? ",
      plainLink: "Open the space portfolio",
      plainSuffix: ".",
      responseLine: (responseTime: string) => responseTime,
      mailSubject: "Hello Payal — hello from your portfolio",
    },
    nextStop: "Next stop",
    routeComplete: "Route complete",
    keepDriving: "Keep driving",
    nextBase: (number: string, name: string) => `${number} · ${name}`,
    allDocked: "All five bases docked",
  },
  scene: {
    allDocked: "All five bases docked",
    nextBase: (number: string, name: string, distance: number) =>
      `${number} · ${name} — ${distance} m`,
  },
};
