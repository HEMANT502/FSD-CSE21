import { ArrowUp, Github, Linkedin, Mail } from 'lucide-react';
import { NAV_LINKS, PERSONAL_INFO } from '../data/portfolioData';
import '../styles/footer.css';

export default function Footer() {
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavClick = (event, id) => {
    event.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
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
            <p className="footer-brand-role">Full Stack Developer</p>
            <p className="footer-brand-note">
              B.Tech Computer Science Engineering student at {PERSONAL_INFO.college}, passionate
              about modern web applications and problem solving.
            </p>
          </div>

          <div>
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
          </div>

          <div className="footer-connect">
            <h2 className="footer-heading" style={{ marginBottom: 0 }}>
              Connect
            </h2>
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
            &copy; {year} {PERSONAL_INFO.name}. Built with React &amp; Vite.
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
