import { useCallback, useEffect } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Github,
  Info,
  Sparkles,
} from 'lucide-react';
import Modal from './Modal';
import StatusBadge from './StatusBadge';

export default function ProjectModal({
  project,
  projects = [],
  onSelectProject,
  onClose,
}) {
  const currentIndex = project
    ? projects.findIndex((item) => item.id === project.id)
    : -1;
  const canNavigate = projects.length > 1 && currentIndex !== -1 && Boolean(onSelectProject);

  const handlePrev = useCallback(() => {
    if (!canNavigate) return;
    const prevIndex = (currentIndex - 1 + projects.length) % projects.length;
    onSelectProject(projects[prevIndex]);
  }, [canNavigate, currentIndex, onSelectProject, projects]);

  const handleNext = useCallback(() => {
    if (!canNavigate) return;
    const nextIndex = (currentIndex + 1) % projects.length;
    onSelectProject(projects[nextIndex]);
  }, [canNavigate, currentIndex, onSelectProject, projects]);

  useEffect(() => {
    if (!project || !canNavigate) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, canNavigate, handlePrev, handleNext]);

  return (
    <Modal
      isOpen={Boolean(project)}
      onClose={onClose}
      titleId="project-modal-title"
      closeLabel="Close project details"
    >
      {project && (
        <>
          <img
            src={project.image}
            alt={project.imageAlt}
            className="modal-project-image"
            width="640"
            height="360"
            decoding="async"
          />

          <div className="modal-badges-row">
            {project.featured && (
              <span className="featured-pill">
                <Sparkles size={12} aria-hidden="true" />
                <span>Featured</span>
              </span>
            )}
            <StatusBadge status={project.status} tone={project.statusTone} />
            {project.category && <span className="modal-category-pill">{project.category}</span>}
          </div>

          <h3 id="project-modal-title" className="modal-title">
            {project.title}
          </h3>

          <p className="modal-text">{project.description}</p>

          {project.implementedFeatures?.length > 0 && (
            <div className="modal-section-block">
              <h4 className="modal-section-heading">
                {project.plannedFeatures?.length > 0
                  ? 'Current Stage (Implemented)'
                  : 'Key Features'}
              </h4>
              <ul className="modal-feature-list">
                {project.implementedFeatures.map((item) => (
                  <li key={item}>
                    <CheckCircle2 size={15} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {project.plannedFeatures?.length > 0 && (
            <div className="modal-section-block">
              <h4 className="modal-section-heading">Planned Features</h4>
              <ul className="modal-feature-list">
                {project.plannedFeatures.map((item) => (
                  <li key={item}>
                    <Sparkles size={15} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="modal-section-block">
            <h4 className="modal-section-heading">{project.technologiesLabel}</h4>
            <div className="tech-tags">
              {project.technologies.map((tech) => (
                <span key={tech} className="tech-tag">
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {project.note && (
            <div className="dev-disclaimer modal-disclaimer" role="note">
              <Info size={16} aria-hidden="true" />
              <span>{project.note}</span>
            </div>
          )}

          <div className="modal-footer-bar">
            <div className="modal-actions">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary btn-sm"
                >
                  <Github size={15} aria-hidden="true" />
                  <span>View Source on GitHub</span>
                </a>
              )}

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  <ExternalLink size={15} aria-hidden="true" />
                  <span>Open Live Demo</span>
                </a>
              )}

              <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
                Close
              </button>
            </div>

            {canNavigate && (
              <div className="modal-pager" aria-label="Browse projects">
                <button
                  type="button"
                  className="modal-pager-btn"
                  onClick={handlePrev}
                  aria-label="Previous project"
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                </button>
                <span className="modal-pager-count">
                  {currentIndex + 1} / {projects.length}
                </span>
                <button
                  type="button"
                  className="modal-pager-btn"
                  onClick={handleNext}
                  aria-label="Next project"
                >
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </Modal>
  );
}
