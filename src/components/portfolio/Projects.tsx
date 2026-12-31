import { pageCopy } from "@content/page-copy";
import { socials } from "@content/profile";
import { otherProjects, projects } from "@content/projects";
import { ArrowRight } from "@/components/shared/Icons";
import { SectionHead } from "@/components/shared/SectionHead";
import { OtherProjects } from "./OtherProjects";
import { ProjectsCarousel } from "./ProjectsCarousel";

/** Software section: project carousel with a "View all projects" link. */
export function Projects() {
  const github = socials.find((item) => item.label === "GitHub");

  return (
    <section id="projects" className="section software" aria-labelledby="projects-title">
      <SectionHead
        id="projects-title"
        label={pageCopy.sections.software}
        more={
          github && (
            <a
              className="sec-head__more"
              href={github.href}
              target="_blank"
              rel="noreferrer noopener"
            >
              {pageCopy.sections.viewAllProjects} <ArrowRight />
            </a>
          )
        }
      />

      <ProjectsCarousel projects={projects} />

      <OtherProjects projects={otherProjects} />
    </section>
  );
}
