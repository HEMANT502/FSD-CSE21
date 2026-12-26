import { useEffect, useState } from 'react';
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
import { PERSONAL_INFO } from '../data/portfolioData';
import '../styles/hero.css';

function useTypingEffect(words, typeSpeed = 80, deleteSpeed = 45, pauseMs = 1700) {
  const [wordIndex, setWordIndex] = useState(0);
  const [displayed, setDisplayed] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplayed(words[0] || '');
      return undefined;
    }

    const currentWord = words[wordIndex % words.length];
    let timeoutId;

    if (!isDeleting && displayed === currentWord) {
      timeoutId = window.setTimeout(() => setIsDeleting(true), pauseMs);
    } else if (isDeleting && displayed === '') {
      setIsDeleting(false);
      setWordIndex((prev) => (prev + 1) % words.length);
    } else {
      timeoutId = window.setTimeout(
        () => {
          setDisplayed((prev) =>
            isDeleting ? currentWord.slice(0, prev.length - 1) : currentWord.slice(0, prev.length + 1)
          );
        },
        isDeleting ? deleteSpeed : typeSpeed
      );
    }

    return () => window.clearTimeout(timeoutId);
  }, [words, wordIndex, displayed, isDeleting, typeSpeed, deleteSpeed, pauseMs]);

  return displayed;
}

export default function Hero({ onResumeClick, checkingResume }) {
  const typedRole = useTypingEffect(PERSONAL_INFO.typingRoles);

  const scrollToSection = (event, id) => {
    event.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="home" className="hero">
      <div className="container">
        <div className="hero-grid">
          <motion.div
            className="hero-content"
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="hero-badge">
              <span className="status-dot" aria-hidden="true" />
              <span>B.Tech CSE · {PERSONAL_INFO.academicYear} at ABESEC</span>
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
                onClick={(e) => scrollToSection(e, 'projects')}
              >
                <span>Explore My Work</span>
                <ArrowRight size={17} aria-hidden="true" />
              </a>

              <a
                href="#contact"
                className="btn btn-secondary"
                onClick={(e) => scrollToSection(e, 'contact')}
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
          </motion.div>

          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.72, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="avatar-stage">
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
            </div>
          </motion.div>
        </div>
      </div>

      <a
        href="#about"
        className="hero-scroll-hint"
        onClick={(e) => scrollToSection(e, 'about')}
        aria-label="Scroll down to About section"
      >
        <span>Scroll</span>
        <ArrowDown size={15} aria-hidden="true" />
      </a>
    </section>
  );
}
