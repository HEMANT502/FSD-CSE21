import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Cloud,
  CloudRain,
  ExternalLink,
  Eye,
  Github,
  Info,
  Pause,
  Play,
  Snowflake,
  Sparkles,
  Sun,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import { TANSEN_MOODS } from '../data/portfolioData';
import { EASE_OUT_EXPO } from '../utils/motion';

const MOOD_ICONS = {
  rainy: CloudRain,
  sunny: Sun,
  cloudy: Cloud,
  cold: Snowflake,
};

export default function TansenShowcase({ project, onInspect }) {
  const [mood, setMood] = useState(TANSEN_MOODS[0].id);
  const [waveActive, setWaveActive] = useState(true);
  const moodBtnRefs = useRef([]);
  const activeMood = TANSEN_MOODS.find((item) => item.id === mood) || TANSEN_MOODS[0];

  const handleMoodKeyDown = (event, index) => {
    const total = TANSEN_MOODS.length;
    let nextIndex = -1;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % total;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + total) % total;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = total - 1;

    if (nextIndex !== -1) {
      event.preventDefault();
      setMood(TANSEN_MOODS[nextIndex].id);
      moodBtnRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <motion.article
      className="project-featured"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.58, ease: EASE_OUT_EXPO }}
    >
      <div className="featured-media">
        <img
          src={project.image}
          alt={project.imageAlt}
          className="featured-image"
          loading="lazy"
          decoding="async"
          width="800"
          height="500"
        />
        <div
          className={`featured-atmosphere-overlay featured-atmosphere--${mood}`}
          aria-hidden="true"
        />

        <div className="featured-media-top">
          <span className="featured-pill">
            <Sparkles size={13} aria-hidden="true" />
            <span>Featured Project</span>
          </span>
          <StatusBadge status={project.status} tone={project.statusTone} />
        </div>

        <div className="featured-media-bottom">
          <div className="atmosphere-header">
            <div>
              <p className="atmosphere-label">Mood Theme Concept Preview</p>
              <p className="atmosphere-note" aria-live="polite">
                {activeMood.atmosphereTag} · Visual preview only
              </p>
            </div>
            <div className="wave-controls">
              <div
                className={`soundwave ${waveActive ? '' : 'soundwave--paused'}`}
                aria-hidden="true"
              >
                <span className="soundwave-bar" />
                <span className="soundwave-bar" />
                <span className="soundwave-bar" />
                <span className="soundwave-bar" />
                <span className="soundwave-bar" />
              </div>
              <button
                type="button"
                className="wave-toggle-btn"
                aria-label={
                  waveActive ? 'Pause decorative wave animation' : 'Resume decorative wave animation'
                }
                aria-pressed={!waveActive}
                title={waveActive ? 'Pause wave motion' : 'Play wave motion'}
                onClick={() => setWaveActive((prev) => !prev)}
              >
                {waveActive ? <Pause size={12} aria-hidden="true" /> : <Play size={12} aria-hidden="true" />}
              </button>
            </div>
          </div>

          <div
            className="mood-switcher"
            role="radiogroup"
            aria-label="Preview weather atmosphere"
          >
            {TANSEN_MOODS.map((item, index) => {
              const MoodIcon = MOOD_ICONS[item.id] || Cloud;
              const isActive = mood === item.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    moodBtnRefs.current[index] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  tabIndex={isActive ? 0 : -1}
                  className={`mood-btn ${isActive ? 'mood-btn--active' : ''}`}
                  onClick={() => setMood(item.id)}
                  onKeyDown={(e) => handleMoodKeyDown(e, index)}
                >
                  <MoodIcon size={13} aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <p className="mood-palette-hint">{activeMood.paletteHint}</p>
        </div>
      </div>

      <div className="featured-body">
        <div>
          {project.category && <p className="project-category">{project.category}</p>}
          <h3 className="featured-title">{project.title}</h3>
          <p className="featured-description">{project.description}</p>
        </div>

        <div className="feature-split-box">
          <h4 className="feature-split-title">
            <Sparkles size={14} aria-hidden="true" />
            <span>Planned Features (Not Yet Live)</span>
          </h4>
          <ul className="planned-grid">
            {project.plannedFeatures.map((feature) => (
              <li key={feature} className="planned-item">
                <CheckCircle2 aria-hidden="true" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="dev-disclaimer" role="note">
          <Info size={16} aria-hidden="true" />
          <span>{project.note}</span>
        </div>

        <div>
          <p className="tech-group-label">{project.technologiesLabel}</p>
          <div className="tech-tags">
            {project.technologies.map((tech) => (
              <span key={tech} className="tech-tag">
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="project-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onInspect(project)}
          >
            <Eye size={15} aria-hidden="true" />
            <span>View Roadmap &amp; Details</span>
          </button>

          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
            >
              <Github size={15} aria-hidden="true" />
              <span>GitHub</span>
            </a>
          )}

          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost btn-sm"
            >
              <ExternalLink size={15} aria-hidden="true" />
              <span>Live Demo</span>
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}
