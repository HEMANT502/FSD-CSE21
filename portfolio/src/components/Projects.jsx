import { useState } from 'react';
import { motion } from 'framer-motion';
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
} from 'lucide-react';
import SectionHeader from './SectionHeader';
import StatusBadge from './StatusBadge';
import ProjectCard from './ProjectCard';
import ProjectModal from './ProjectModal';
import { PERSONAL_INFO, PROJECTS } from '../data/portfolioData';
import { EASE_OUT_EXPO } from '../utils/motion';
import '../styles/projects.css';

const WEATHER_MOODS = [
  { id: 'rainy', label: 'Rainy', icon: CloudRain },
  { id: 'sunny', label: 'Sunny', icon: Sun },
  { id: 'cloudy', label: 'Cloudy', icon: Cloud },
  { id: 'cold', label: 'Cold', icon: Snowflake },
];

const PROJECT_FILTERS = [
  { id: 'all', label: 'All Projects' },
  { id: 'completed', label: 'Completed' },
  { id: 'development', label: 'In Development' },
];

export default function Projects() {
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [mood, setMood] = useState('rainy');

  const filteredProjects =
    activeFilter === 'all'
      ? PROJECTS
      : PROJECTS.filter((project) => project.statusTone === activeFilter);

  const featuredProject = filteredProjects.find((p) => p.featured);
  const standardProjects = filteredProjects.filter((p) => !p.featured);

  const getFilterCount = (filterId) =>
    filterId === 'all'
      ? PROJECTS.length
      : PROJECTS.filter((project) => project.statusTone === filterId).length;

  return (
    <section id="projects" className="section">
      <div className="container">
        <SectionHeader
          eyebrow="Selected Work"
          title="Featured"
          accent="Projects"
          subtitle="Academic foundations in C++ alongside my flagship concept project under active development."
        />

        <div className="filter-bar" role="group" aria-label="Filter projects by status">
          {PROJECT_FILTERS.map((filter) => {
            const isActive = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                className={`filter-tab ${isActive ? 'filter-tab--active' : ''}`}
                aria-pressed={isActive}
                onClick={() => setActiveFilter(filter.id)}
              >
                <span>{filter.label}</span>
                <span className="filter-count">{getFilterCount(filter.id)}</span>
              </button>
            );
          })}
        </div>

        <p className="projects-filter-summary" aria-live="polite">
          Showing {filteredProjects.length}{' '}
          {filteredProjects.length === 1 ? 'project' : 'projects'}
        </p>

        <div className="projects-stack">
          {featuredProject && (
            <motion.article
              className="project-featured"
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.16 }}
              transition={{ duration: 0.58, ease: EASE_OUT_EXPO }}
            >
              <div className="featured-media">
                <img
                  src={featuredProject.image}
                  alt={featuredProject.imageAlt}
                  className="featured-image"
                  loading="lazy"
                  decoding="async"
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
                  <p className="featured-description">{featuredProject.description}</p>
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

          {standardProjects.length > 0 && (
            <div className="projects-grid">
              {standardProjects.map((project, index) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={index}
                  onInspect={setSelectedProject}
                />
              ))}
            </div>
          )}
        </div>

        <p className="projects-footer-note">
          Explore more of my code and upcoming repositories on{' '}
          <a href={PERSONAL_INFO.githubUrl} target="_blank" rel="noopener noreferrer">
            GitHub ({PERSONAL_INFO.githubHandle})
          </a>
          .
        </p>
      </div>

      <ProjectModal
        project={selectedProject}
        projects={filteredProjects}
        onSelectProject={setSelectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
