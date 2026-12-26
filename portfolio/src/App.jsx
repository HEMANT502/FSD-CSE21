import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { FileText, Mail } from 'lucide-react';
import BackgroundEffects from './components/BackgroundEffects';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Education from './components/Education';
import Contact from './components/Contact';
import Footer from './components/Footer';
import BackToTopFab from './components/BackToTopFab';
import Modal from './components/Modal';
import Toast from './components/Toast';
import { NAV_LINKS, PERSONAL_INFO } from './data/portfolioData';
import { useActiveSection } from './hooks/useActiveSection';
import { useResumeDownload } from './hooks/useResumeDownload';

export default function App() {
  const sectionIds = useMemo(() => NAV_LINKS.map((link) => link.id), []);
  const activeSection = useActiveSection(sectionIds);
  const [resumeModalOpen, setResumeModalOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(0);

  const dismissToast = useCallback(() => {
    window.clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  const showToast = useCallback((payload) => {
    if (!payload?.message) return;
    window.clearTimeout(toastTimerRef.current);
    setToast({
      id: Date.now(),
      type: payload.type || 'info',
      message: payload.message,
    });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3600);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimerRef.current), []);

  const openResumeNotice = useCallback(() => {
    setResumeModalOpen(true);
  }, []);

  const { handleResumeDownload, checking } = useResumeDownload(openResumeNotice, showToast);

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

        <main id="main-content" className="main-content" tabIndex={-1}>
          <Hero onResumeClick={handleResumeDownload} checkingResume={checking} />
          <About />
          <Skills />
          <Projects />
          <Education />
          <Contact onNotify={showToast} />
        </main>

        <Footer />

        <BackToTopFab />

        <Toast toast={toast} onDismiss={dismissToast} />

        {/* Graceful Resume Notice Modal when public/resume.pdf isn't added yet */}
        <Modal
          isOpen={resumeModalOpen}
          onClose={() => setResumeModalOpen(false)}
          titleId="resume-modal-title"
          closeLabel="Close resume notice"
          compact
        >
          <div className="modal-icon-badge" aria-hidden="true">
            <FileText size={22} />
          </div>

          <h3 id="resume-modal-title" className="modal-title">
            Resume Not Uploaded Yet
          </h3>

          <p className="modal-text">
            A downloadable PDF resume hasn&apos;t been added yet. You can request the latest copy
            via email, or add your PDF file to enable instant downloads automatically:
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
        </Modal>
      </div>
    </MotionConfig>
  );
}
