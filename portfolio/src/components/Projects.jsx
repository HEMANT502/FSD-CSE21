import { useState } from 'react';
import SectionHeader from './SectionHeader';
import TansenShowcase from './TansenShowcase';
import ProjectCard from './ProjectCard';
import ProjectModal from './ProjectModal';
import { PERSONAL_INFO, PROJECTS } from '../data/portfolioData';
import '../styles/projects.css';

const PROJECT_FILTERS = [
  { id: 'all', label: 'All Projects' },
  { id: 'completed', label: 'Completed' },
  { id: 'development', label: 'In Development' },
];

export default function Projects() {
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');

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
            <TansenShowcase project={featuredProject} onInspect={setSelectedProject} />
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
