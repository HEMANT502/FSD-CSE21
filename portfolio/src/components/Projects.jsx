import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Cloud,
  CloudRain,
  ExternalLink,
  Eye,
  Github,
  Info,
  Snowflake,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { PERSONAL_INFO, PROJECTS } from '../data/portfolioData';
import '../styles/projects.css';

const WEATHER_MOODS = [
  { id: 'rainy', label: 'Rainy', icon: CloudRain },
  { id: 'sunny', label: 'Sunny', icon: Sun },
  { id: 'cloudy', label: 'Cloudy', icon: Cloud },
  { id: 'cold', label: 'Cold', icon: Snowflake },
];

function StatusBadge({ status, tone }) {
  return (
    <span className={`status-badge status-badge--${tone}`}>
      <span className="status-badge-dot" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}

export default function Projects() {
  const [selectedProject, setSelectedProject] = useState(null);
  const [mood, setMood] = useState('rainy');

  const featuredProject = PROJECTS.find((p) => p.featured);
  const standardProjects = PROJECTS.filter((p) => !p.featured);

  useEffect(() => {
    if (!selectedProject) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedProject]);

  return (
    <section id="projects" className="section">
      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
        >
          <span className="section-eyebrow">Selected Work</span>
          <h2 className="section-title">
            Featured <span className="gradient-accent">Projects</span>
          </h2>
          <p className="section-subtitle">
            Academic foundations in C++ alongside my flagship concept project under active development.
          </p>
        </motion.div>

        <div className="projects-stack">
          {/* Featured Project: Tansen */}
          {featuredProject && (
            <motion.article
              className="project-featured"
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.16 }}
              transition={{ duration: 0.6 }}
            >
              <div className="featured-media">
                <img
                  src={featuredProject.image}
                  alt={featuredProject.imageAlt}
                  className="featured-image"
                  loading="lazy"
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
                  <StatusBadge
                    status={featuredProject.status}
                    tone={featuredProject.statusTone}
                  />
                </div>

                <div className="featured-media-bottom">
                  <div className="atmosphere-header">
                    <div>
                      <p className="atmosphere-label">Mood Theme Concept Preview</p>
                      <p className="atmosphere-note">Visual atmosphere preview only</p>
                    </div>
                    <div className="soundwave" aria-hidden="true">
                      <span className="soundwave-bar" />
                      <span className="soundwave-bar" />
                      <span className="soundwave-bar" />
                      <span className="soundwave-bar" />
                      <span className="soundwave-bar" />
                    </div>
                  </div>
                  <div className="mood-switcher" role="group" aria-label="Preview weather atmosphere">
                    {WEATHER_MOODS.map((item) => {
                      const MoodIcon = item.icon;
                      const isActive = mood === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={`mood-btn ${isActive ? 'mood-btn--active' : ''}`}
                          aria-pressed={isActive}
                          onClick={() => setMood(item.id)}
                        >
                          <MoodIcon size={13} aria-hidden="true" />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="featured-body">
                <div>
                  <h3 className="featured-title">{featuredProject.title}</h3>
                  <p className="featured-description" style={{ marginTop: '0.65rem' }}>
                    {featuredProject.description}
                  </p>
                </div>

                <div className="feature-split-box">
                  <h4 className="feature-split-title">
                    <Sparkles size={14} aria-hidden="true" />
                    <span>Planned Features (Not Yet Live)</span>
                  </h4>
                  <ul className="planned-grid">
                    {featuredProject.plannedFeatures.map((feature) => (
                      <li key={feature} className="planned-item">
                        <CheckCircle2 aria-hidden="true" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="dev-disclaimer" role="note">
                  <Info size={16} aria-hidden="true" />
                  <span>{featuredProject.note}</span>
                </div>

                <div>
                  <p className="tech-group-label">{featuredProject.technologiesLabel}</p>
                  <div className="tech-tags">
                    {featuredProject.technologies.map((tech) => (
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
                    onClick={() => setSelectedProject(featuredProject)}
                  >
                    <Eye size={15} aria-hidden="true" />
                    <span>View Roadmap &amp; Details</span>
                  </button>

                  {featuredProject.githubUrl && (
                    <a
                      href={featuredProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary btn-sm"
                    >
                      <Github size={15} aria-hidden="true" />
                      <span>GitHub</span>
                    </a>
                  )}

                  {featuredProject.liveUrl && (
                    <a
                      href={featuredProject.liveUrl}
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
          )}

          {/* Standard Project Cards */}
          <div className="projects-grid">
            {standardProjects.map((project, index) => (
              <motion.article
                key={project.id}
                className="glass-card project-card"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{ duration: 0.52, delay: index * 0.1 }}
              >
                <div className="project-media">
                  <img
                    src={project.image}
                    alt={project.imageAlt}
                    className="project-image"
                    loading="lazy"
                  />
                  <div className="project-media-overlay" aria-hidden="true" />
                  <div className="project-media-badge">
                    <StatusBadge status={project.status} tone={project.statusTone} />
                  </div>
                </div>

                <div className="project-body">
                  <div>
                    <h3 className="project-title">{project.title}</h3>
                    <p className="project-description" style={{ marginTop: '0.55rem' }}>
                      {project.description}
                    </p>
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
                      className="btn btn-secondary btn-sm"
                      onClick={() => setSelectedProject(project)}
                    >
                      <Eye size={15} aria-hidden="true" />
                      <span>View Details</span>
                    </button>

                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary btn-sm"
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
            ))}
          </div>
        </div>

        <p className="projects-footer-note">
          Explore more of my code and upcoming repositories on{' '}
          <a href={PERSONAL_INFO.githubUrl} target="_blank" rel="noopener noreferrer">
            GitHub (@HEMANT502)
          </a>
          .
        </p>
      </div>

      {/* Interactive Project Details Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            className="modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelectedProject(null)}
          >
            <motion.div
              className="modal-panel"
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="modal-close"
                aria-label="Close project details"
                onClick={() => setSelectedProject(null)}
              >
                <X size={18} />
              </button>

              <img
                src={selectedProject.image}
                alt={selectedProject.imageAlt}
                className="modal-project-image"
              />

              <div className="modal-badges-row">
                {selectedProject.featured && (
                  <span className="featured-pill">
                    <Sparkles size={12} aria-hidden="true" />
                    <span>Featured</span>
                  </span>
                )}
                <StatusBadge
                  status={selectedProject.status}
                  tone={selectedProject.statusTone}
                />
              </div>

              <h3 id="project-modal-title" className="modal-title">
                {selectedProject.title}
              </h3>

              <p className="modal-text">{selectedProject.description}</p>

              {selectedProject.implementedFeatures?.length > 0 && (
                <div className="modal-section-block">
                  <h4 className="modal-section-heading">
                    {selectedProject.plannedFeatures?.length > 0
                      ? 'Current Stage (Implemented)'
                      : 'Key Features'}
                  </h4>
                  <ul className="modal-feature-list">
                    {selectedProject.implementedFeatures.map((item) => (
                      <li key={item}>
                        <CheckCircle2 size={15} aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedProject.plannedFeatures?.length > 0 && (
                <div className="modal-section-block">
                  <h4 className="modal-section-heading">Planned Features</h4>
                  <ul className="modal-feature-list">
                    {selectedProject.plannedFeatures.map((item) => (
                      <li key={item}>
                        <Sparkles size={15} aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="modal-section-block">
                <h4 className="modal-section-heading">{selectedProject.technologiesLabel}</h4>
                <div className="tech-tags">
                  {selectedProject.technologies.map((tech) => (
                    <span key={tech} className="tech-tag">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {selectedProject.note && (
                <div className="dev-disclaimer" style={{ marginBottom: '1.25rem' }}>
                  <Info size={16} aria-hidden="true" />
                  <span>{selectedProject.note}</span>
                </div>
              )}

              <div className="modal-actions">
                {selectedProject.githubUrl && (
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                  >
                    <Github size={15} aria-hidden="true" />
                    <span>View Source on GitHub</span>
                  </a>
                )}

                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    <ExternalLink size={15} aria-hidden="true" />
                    <span>Open Live Demo</span>
                  </a>
                )}

                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setSelectedProject(null)}
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
