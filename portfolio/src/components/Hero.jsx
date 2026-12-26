import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  Braces,
  Code2,
  Cpu,
  Download,
  Github,
  Loader2,
  Mail,
  MapPin,
  Terminal,
} from 'lucide-react';
import { PERSONAL_INFO, PROJECTS, TOTAL_SKILLS_COUNT } from '../data/portfolioData';
import { useTypingEffect } from '../hooks/useTypingEffect';
import { EASE_OUT_EXPO } from '../utils/motion';
import { scrollToSection } from '../utils/scroll';
import '../styles/hero.css';

export default function Hero({ onResumeClick, checkingResume }) {
  const typedRole = useTypingEffect(PERSONAL_INFO.typingRoles);

  const handleScroll = (event, id) => {
    event.preventDefault();
    scrollToSection(id, { updateHash: true });
  };

  return (
    <section id="home" className="hero">
      <div className="container">
        <div className="hero-grid">
          <motion.div
            className="hero-content"
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
          >
            <div className="hero-badge">
              <span className="status-dot" aria-hidden="true" />
              <span>B.Tech CSE · {PERSONAL_INFO.academicYear} at {PERSONAL_INFO.collegeShort}</span>
            </div>

            <h1 className="hero-title">
              Hi, I&apos;m{' '}
              <span className="gradient-text">{PERSONAL_INFO.name}.</span>
            </h1>

            <p className="hero-subtitle">{PERSONAL_INFO.title}</p>

            <div className="hero-typing-row" aria-live="polite">
              <span className="hero-typing-prefix">&gt;_</span>
              <span className="hero-typing-text">{typedRole}</span>
              <span className="typing-cursor" aria-hidden="true" />
            </div>

            <p className="hero-description">{PERSONAL_INFO.heroIntro}</p>

            <div className="hero-cta-group">
              <a
                href="#projects"
                className="btn btn-primary"
                onClick={(e) => handleScroll(e, 'projects')}
              >
                <span>Explore My Work</span>
                <ArrowRight size={17} aria-hidden="true" />
              </a>

              <a
                href="#contact"
                className="btn btn-secondary"
                onClick={(e) => handleScroll(e, 'contact')}
              >
                <Mail size={16} aria-hidden="true" />
                <span>Contact Me</span>
              </a>

              <button
                type="button"
                className="btn btn-ghost"
                onClick={onResumeClick}
                disabled={checkingResume}
              >
                {checkingResume ? (
                  <Loader2 size={16} className="spin-icon" aria-hidden="true" />
                ) : (
                  <Download size={16} aria-hidden="true" />
                )}
                <span>Download Resume</span>
              </button>
            </div>

            <div className="hero-meta-row">
              <span className="hero-meta-item">
                <MapPin size={15} aria-hidden="true" />
                <span>{PERSONAL_INFO.location}</span>
              </span>

              <a
                href={PERSONAL_INFO.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hero-social-link"
                aria-label="Hemant Kumar Thakur on GitHub"
              >
                <Github size={16} aria-hidden="true" />
                <span>github.com/HEMANT502</span>
              </a>
            </div>

            <dl className="hero-snapshot" aria-label="Portfolio overview">
              <div className="hero-snapshot-item">
                <dt className="hero-snapshot-label">Projects</dt>
                <dd className="hero-snapshot-value">{PROJECTS.length}</dd>
              </div>
              <div className="hero-snapshot-item">
                <dt className="hero-snapshot-label">Skills &amp; Core CS</dt>
                <dd className="hero-snapshot-value">{TOTAL_SKILLS_COUNT}</dd>
              </div>
              <div className="hero-snapshot-item">
                <dt className="hero-snapshot-label">B.Tech CSE</dt>
                <dd className="hero-snapshot-value">{PERSONAL_INFO.academicYear}</dd>
              </div>
            </dl>
          </motion.div>

          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.72, delay: 0.12, ease: EASE_OUT_EXPO }}
          >
            <motion.div
              className="avatar-stage"
              whileHover={{ scale: 1.02 }}
              transition={{ type: 'spring', stiffness: 220, damping: 24 }}
            >
              <div className="avatar-glow-ring" aria-hidden="true" />
              <div className="avatar-orbit-ring" aria-hidden="true" />

              <div className="avatar-frame">
                <div className="avatar-inner">
                  <img
                    src={PERSONAL_INFO.avatarPath}
                    alt={`Illustrated developer avatar of ${PERSONAL_INFO.name}`}
                    className="avatar-image"
                    width="420"
                    height="420"
                    decoding="async"
                    fetchPriority="high"
                  />
                </div>
              </div>

              <div className="floating-badge floating-badge--tl" aria-hidden="true">
                <Braces />
                <span>React.js</span>
              </div>

              <div className="floating-badge floating-badge--tr" aria-hidden="true">
                <Cpu />
                <span>C++ &amp; DSA</span>
              </div>

              <div className="floating-badge floating-badge--bl" aria-hidden="true">
                <Terminal />
                <span>Node.js</span>
              </div>

              <div className="floating-badge floating-badge--br" aria-hidden="true">
                <Code2 />
                <span>Full Stack</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      <a
        href="#about"
        className="hero-scroll-hint"
        onClick={(e) => handleScroll(e, 'about')}
        aria-label="Scroll down to About section"
      >
        <span>Scroll</span>
        <ArrowDown size={15} aria-hidden="true" />
      </a>
    </section>
  );
}
