import { pageCopy } from "@content/page-copy";
import type { OtherProject } from "@content/projects";
import { ArrowUpRight, GitHubIcon } from "@/components/shared/Icons";

const { projects: copy } = pageCopy;

/**
 * Card grid of more projects, below the carousel. Each card holds the title,
 * a short description from the README, and icon-only links with accessible
 * labels: GitHub for every card, and a live-site link only if hosted.
 */
export function OtherProjects({ projects }: { projects: OtherProject[] }) {
  if (projects.length === 0) return null;

  return (
    <div className="op-grid">
      {projects.map((project) => (
        <article key={project.slug} className="op-card">
          <h3 className="op-card__title">{project.title}</h3>
          <p className="op-card__summary">{project.summary}</p>
          <div className="op-card__links">
            {project.githubUrl && (
              <a
                className="op-icon-link"
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={copy.githubLabel(project.title)}
              >
                <GitHubIcon />
              </a>
            )}
            {project.hostedUrl && (
              <a
                className="op-icon-link"
                href={project.hostedUrl}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={copy.liveLabel(project.title)}
              >
                <ArrowUpRight />
              </a>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
