import { pageCopy } from "@content/page-copy";
import { experience } from "@content/profile";
import { SectionHead } from "@/components/shared/SectionHead";

/** Experience section: one tab per role and the role details. */
export function Experience() {
  const job = experience[0];

  return (
    <section id="experience" className="section experience" aria-labelledby="experience-title">
      <SectionHead id="experience-title" label={pageCopy.sections.experience} />

      {job && (
        <div className="exp__grid">
          <div className="exp__tabs" aria-hidden="true">
            <p className="exp__tab is-active">{job.companyShort ?? job.company}</p>
          </div>

          <article className="exp__body">
            <h3 className="exp__role">
              {job.role}{" "}
              <span>
                {pageCopy.experience.roleSeparator}
                {job.companyShort ?? job.company}
              </span>
            </h3>
            <p className="exp__context">{job.context ?? job.company}</p>
            <p className="exp__period">{job.period}</p>
            <ul className="exp__bullets">
              {(job.bullets ?? [job.description]).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        </div>
      )}
    </section>
  );
}
