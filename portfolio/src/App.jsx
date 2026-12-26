import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { FileText, Mail, X } from 'lucide-react';
import BackgroundEffects from './components/BackgroundEffects';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Education from './components/Education';
import Contact from './components/Contact';
import Footer from './components/Footer';
import { NAV_LINKS, PERSONAL_INFO } from './data/portfolioData';
import { useResumeDownload } from './hooks/useResumeDownload';

export default function App() {
  const [activeSection, setActiveSection] = useState('home');
  const [resumeModalOpen, setResumeModalOpen] = useState(false);

  const openResumeNotice = useCallback(() => {
    setResumeModalOpen(true);
  }, []);

  const { handleResumeDownload, checking } = useResumeDownload(openResumeNotice);

  // Track active navigation link while scrolling
  useEffect(() => {
    const sections = NAV_LINKS.map((link) => document.getElementById(link.id)).filter(Boolean);
    if (!sections.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-32% 0px -48% 0px',
        threshold: [0.1, 0.25, 0.5, 0.75],
      }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  // Close resume modal on Escape
  useEffect(() => {
    if (!resumeModalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setResumeModalOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [resumeModalOpen]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="app-shell">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <BackgroundEffects />

        <Navbar
          activeSection={activeSection}
          onResumeClick={handleResumeDownload}
          checkingResume={checking}
        />

        <main id="main-content" className="main-content">
          <Hero onResumeClick={handleResumeDownload} checkingResume={checking} />
          <About />
          <Skills />
          <Projects />
          <Education />
          <Contact />
        </main>

        <Footer />

        {/* Graceful Resume Notice Modal when public/resume.pdf isn't added yet */}
        <AnimatePresence>
          {resumeModalOpen && (
            <motion.div
              className="modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="resume-modal-title"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setResumeModalOpen(false)}
            >
              <motion.div
                className="modal-panel modal-panel--compact"
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.97 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  className="modal-close"
                  aria-label="Close dialog"
                  onClick={() => setResumeModalOpen(false)}
                >
                  <X size={18} />
                </button>

                <div className="modal-icon-badge" aria-hidden="true">
                  <FileText size={22} />
                </div>

                <h3 id="resume-modal-title" className="modal-title">
                  Resume Not Uploaded Yet
                </h3>

                <p className="modal-text">
                  A downloadable PDF resume hasn&apos;t been added yet. You can request the latest
                  copy via email, or add your PDF file to enable instant downloads automatically:
                </p>

                <div className="modal-code-box">public/resume.pdf</div>

                <div className="modal-actions">
                  <a
                    href={`mailto:${PERSONAL_INFO.email}?subject=${encodeURIComponent(
                      'Resume Request — Hemant Kumar Thakur'
                    )}`}
                    className="btn btn-primary btn-sm"
                  >
                    <Mail size={15} aria-hidden="true" />
                    <span>Request via Email</span>
                  </a>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setResumeModalOpen(false)}
                  >
                    Close
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
