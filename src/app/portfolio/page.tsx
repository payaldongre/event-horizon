import type { Metadata, Viewport } from "next";
import { pageCopy } from "@content/page-copy";
import { profile } from "@content/profile";
import { BlackHoleBackground } from "@/components/background/BlackHoleBackground";
import { MeteorField } from "@/components/background/MeteorField";
import { About } from "@/components/portfolio/About";
import { Contact } from "@/components/portfolio/Contact";
import { Experience } from "@/components/portfolio/Experience";
import { Hero } from "@/components/portfolio/Hero";
import { Projects } from "@/components/portfolio/Projects";
import { SiteNav } from "@/components/shared/SiteNav";
import { outfit } from "@/styles/fonts";
import "@/styles/portfolio.css";

export const metadata: Metadata = {
  title: { absolute: pageCopy.metadata.title },
  description: pageCopy.metadata.description,
};

export const viewport: Viewport = {
  themeColor: "#020202",
};

export default function PortfolioPage() {
  return (
    <div id="portfolio-root" className={`portfolio ${outfit.variable}`}>
      <a className="pf-skip" href="#main">
        {pageCopy.skipLink}
      </a>

      <BlackHoleBackground />

      <MeteorField />

      <SiteNav resumeUrl={profile.resumeUrl} />

      <main id="main">
        <Hero />
        <About />
        <Experience />
        <Projects />
      </main>

      <Contact />
    </div>
  );
}
