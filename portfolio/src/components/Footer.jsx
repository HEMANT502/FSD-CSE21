import { ArrowUp, Github, Linkedin, Mail } from 'lucide-react';
import { NAV_LINKS, PERSONAL_INFO, PROJECTS } from '../data/portfolioData';
import { scrollToSection, scrollToTop } from '../utils/scroll';
import '../styles/footer.css';

export default function Footer() {
  const year = new Date().getFullYear();

  const handleNavClick = (event, id) => {
    event.preventDefault();
    scrollToSection(id, { updateHash: true });
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <p className="footer-brand-name">
              {PERSONAL_INFO.name}
              <span className="navbar-logo-dot">.</span>
            </p>
            <p className="footer-brand-role">{PERSONAL_INFO.title}</p>
            <p className="footer-brand-note">
              {PERSONAL_INFO.degree} student ({PERSONAL_INFO.academicYear}) at{' '}
              {PERSONAL_INFO.college}, passionate about modern web applications and problem solving.
            </p>
          </div>

          <nav aria-label="Footer navigation">
            <h2 className="footer-heading">Quick Navigation</h2>
            <ul className="footer-nav-list">
              {NAV_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    className="footer-nav-link"
                    onClick={(e) => handleNavClick(e, link.id)}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="footer-heading">Projects</h2>
            <ul className="footer-project-list">
              {PROJECTS.map((project) => (
                <li key={project.id}>
                  <a
                    href="#projects"
                    className="footer-nav-link"
                    onClick={(e) => handleNavClick(e, 'projects')}
                  >
                    {project.shortTitle}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-connect">
            <h2 className="footer-heading footer-connect-heading">Connect</h2>
            <div className="footer-socials">
              <a
                href={PERSONAL_INFO.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-btn"
                aria-label="GitHub profile"
                title="GitHub"
              >
                <Github size={18} aria-hidden="true" />
              </a>
              {PERSONAL_INFO.linkedinUrl && (
                <a
                  href={PERSONAL_INFO.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-btn"
                  aria-label="LinkedIn profile"
                  title="LinkedIn"
                >
                  <Linkedin size={18} aria-hidden="true" />
                </a>
              )}
              <a
                href={`mailto:${PERSONAL_INFO.email}`}
                className="footer-social-btn"
                aria-label="Send email"
                title="Email"
              >
                <Mail size={18} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copy">
            &copy; {year} {PERSONAL_INFO.name}. Built with React, Vite &amp; Framer Motion.
          </p>

          <button type="button" className="back-to-top" onClick={scrollToTop}>
            <ArrowUp size={15} aria-hidden="true" />
            <span>Back to Top</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
