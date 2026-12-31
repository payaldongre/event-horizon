/**
 * Text shown on the portfolio page (/).
 * Facts about Payal live in content/profile.ts; projects live in content/projects.ts.
 */
import { profile } from "@content/profile";

/** A run of text that may be wrapped in <strong>. Spacing is part of the text. */
export interface CopyPart {
  text: string;
  strong?: boolean;
}

export const pageCopy = {
  metadata: {
    title: "Payal Dongre — AI/ML & backend systems",
    description:
      "Payal Dongre is a Computer Science undergraduate building LLM-powered workflows, backend systems and computer vision solutions. Read her about, experience and projects, or play the Mars rover game.",
  },
  skipLink: "Skip to content",
  nav: {
    label: "Primary",
    mobileLabel: "Mobile primary",
    aboutLabel: "About",
    experienceLabel: "Experience",
    projectsLabel: "Projects",
    contactLabel: "Contact",
    resumeLabel: "Resume",
    marsLabel: "Launch Mars Mission",
    menuOpen: "Open menu",
    menuClose: "Close menu",
  },
  hero: {
    titleBefore: "hi, ",
    titleName: "payal",
    titleAfter: " here.",
    sayHi: "Say hi!",
    resumeLabel: "Resume",
    portraitLabel: `ASCII portrait of ${profile.fullName}. Move your cursor across the portrait or drag on it to scatter the characters.`,
  },
  sections: {
    about: "about me",
    experience: "experience",
    software: "software",
    viewAllProjects: "View all projects",
  },
  about: {
    lead: [
      { text: "Computer Science undergraduate building " },
      { text: "LLM-powered workflows", strong: true },
      { text: ", " },
      { text: "backend systems", strong: true },
      { text: " and " },
      { text: "computer vision", strong: true },
      { text: " solutions. Based in Pandharpur, Maharashtra, India." },
    ] as CopyPart[],
    education: [
      { text: "B.Tech in Computer Science and Engineering at " },
      { text: "SKN Sinhgad College of Engineering", strong: true },
      { text: " (PAH Solapur University). Expected May 2027, CGPA 9.38/10." },
    ] as CopyPart[],
    techLead: "Here are some technologies I have been working with:",
    techListLabel: "Technologies I work with",
    alsoPrefix: "Also working with ",
    photoAlt: `${profile.fullName}, photo`,
  },
  experience: {
    roleSeparator: "@ ",
  },
  projects: {
    regionLabel: "Projects",
    prevLabel: "Previous project",
    nextLabel: "Next project",
    dotsLabel: "Choose a project",
    slideLabel: (index: number, count: number, title: string) => `${index} of ${count}: ${title}`,
    dotLabel: (title: string) => `Show ${title}`,
    githubLabel: (title: string) => `${title} on GitHub`,
    liveLabel: (title: string) => `Open ${title} live site`,
    statusLabel: (index: number, count: number, title: string) =>
      `Project ${index} of ${count}: ${title}`,
  },
  contact: {
    heading: "contact",
    iconsLabel: "Contact Payal",
    emailLabel: "Email Payal",
    githubLabel: "Payal on GitHub",
    linkedinLabel: "Payal on LinkedIn",
  },
  footer: {
    copy: "Built and designed by Payal Dongre. All rights reserved. ©",
  },
};
