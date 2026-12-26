import { motion } from 'framer-motion';
import { ExternalLink, Eye, Github } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { createFadeUp } from '../utils/motion';

export default function ProjectCard({ project, index, onInspect }) {
  return (
    <motion.article
      layout
      className="glass-card project-card"
      {...createFadeUp(index * 0.08, 24)}
    >
      <div className="project-media">
        <img
          src={project.image}
          alt={project.imageAlt}
          className="project-image"
          loading="lazy"
          decoding="async"
          width="640"
          height="360"
        />
        <div className="project-media-overlay" aria-hidden="true" />
        <div className="project-media-badge">
          <StatusBadge status={project.status} tone={project.statusTone} />
        </div>
      </div>

      <div className="project-body">
        <div>
          {project.category && <p className="project-category">{project.category}</p>}
          <h3 className="project-title">{project.title}</h3>
          <p className="project-description">{project.description}</p>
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
            onClick={() => onInspect(project)}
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
  );
}
