import { pageCopy } from "@content/page-copy";
import { profile, socials } from "@content/profile";
import { GitHubIcon, LinkedInIcon, MailIcon } from "@/components/shared/Icons";
import { SectionHead } from "@/components/shared/SectionHead";

const { contact, footer } = pageCopy;

/** Bottom contact section: email, GitHub and LinkedIn icons, then the footer line. */
export function Contact() {
  const github = socials.find((item) => item.label === "GitHub");
  const linkedin = socials.find((item) => item.label === "LinkedIn");

  return (
    <footer className="site-footer">
      <section id="contact" className="section contact" aria-labelledby="contact-title">
        <SectionHead id="contact-title" label={contact.heading} />

        <ul className="contact__icons" aria-label={contact.iconsLabel}>
          <li>
            <a className="contact__icon" href={`mailto:${profile.email}`} aria-label={contact.emailLabel}>
              <MailIcon />
            </a>
          </li>
          {github && (
            <li>
              <a
                className="contact__icon"
                href={github.href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={contact.githubLabel}
              >
                <GitHubIcon />
              </a>
            </li>
          )}
          {linkedin && (
            <li>
              <a
                className="contact__icon"
                href={linkedin.href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={contact.linkedinLabel}
              >
                <LinkedInIcon />
              </a>
            </li>
          )}
        </ul>
      </section>

      <p className="site-footer__copy">{footer.copy}</p>
    </footer>
  );
}
