import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Menu, X, ChevronRight, Loader2 } from 'lucide-react';
import ScrollProgress from './ScrollProgress';
import { NAV_LINKS, PERSONAL_INFO } from '../data/portfolioData';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../utils/motion';
import { scrollToSection } from '../utils/scroll';
import '../styles/navbar.css';

export default function Navbar({ activeSection, onResumeClick, checkingResume }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const handleNavClick = (event, id) => {
    event.preventDefault();
    setMobileOpen(false);
    scrollToSection(id, { updateHash: true });
  };

  return (
    <>
      <ScrollProgress />
      <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
        <div className="container navbar-inner">
          <a
            href="#home"
            className="navbar-logo"
            onClick={(e) => handleNavClick(e, 'home')}
            aria-label={`${PERSONAL_INFO.name} — Home`}
          >
            {PERSONAL_INFO.logoText}
            <span className="navbar-logo-dot">.</span>
          </a>

          <nav className="navbar-nav" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  className={`navbar-link ${isActive ? 'navbar-link--active' : ''}`}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={(e) => handleNavClick(e, link.id)}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      className="navbar-active-pill"
                      transition={SPRING_SNAPPY}
                    />
                  )}
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="navbar-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm navbar-resume-desktop"
              onClick={onResumeClick}
              disabled={checkingResume}
            >
              {checkingResume ? (
                <Loader2 size={15} className="spin-icon" aria-hidden="true" />
              ) : (
                <Download size={15} aria-hidden="true" />
              )}
              <span>Resume</span>
            </button>

            <button
              type="button"
              className="navbar-toggle"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="mobile-menu-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.nav
              id="mobile-nav-drawer"
              className="mobile-menu"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            >
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    className={`mobile-menu-link ${
                      isActive ? 'mobile-menu-link--active' : ''
                    }`}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(e) => handleNavClick(e, link.id)}
                  >
                    <span>{link.label}</span>
                    <ChevronRight size={16} aria-hidden="true" />
                  </a>
                );
              })}

              <div className="mobile-menu-divider" />

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setMobileOpen(false);
                  onResumeClick();
                }}
                disabled={checkingResume}
              >
                {checkingResume ? (
                  <Loader2 size={16} className="spin-icon" aria-hidden="true" />
                ) : (
                  <Download size={16} aria-hidden="true" />
                )}
                <span>Download Resume</span>
              </button>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
