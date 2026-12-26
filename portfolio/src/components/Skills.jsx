import { useState } from 'react';
import { motion } from 'framer-motion';
import SectionHeader from './SectionHeader';
import { SKILL_CATEGORIES, TOTAL_SKILLS_COUNT } from '../data/portfolioData';
import { getIcon } from '../data/icons';
import { createFadeUp } from '../utils/motion';
import '../styles/skills.css';

export default function Skills() {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const visibleCategories =
    selectedCategory === 'all'
      ? SKILL_CATEGORIES
      : SKILL_CATEGORIES.filter((category) => category.id === selectedCategory);

  const visibleSkillsCount = visibleCategories.reduce(
    (sum, category) => sum + category.skills.length,
    0
  );

  return (
    <section id="skills" className="section">
      <div className="container">
        <SectionHeader
          eyebrow="Capabilities"
          title="Technical"
          accent="Skills"
          subtitle="Technologies and computer science fundamentals I actively learn, practice, and build with."
        />

        <div className="filter-bar" role="group" aria-label="Filter skills by category">
          <button
            type="button"
            className={`filter-tab ${selectedCategory === 'all' ? 'filter-tab--active' : ''}`}
            aria-pressed={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
          >
            <span>All</span>
            <span className="filter-count">{TOTAL_SKILLS_COUNT}</span>
          </button>
          {SKILL_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                className={`filter-tab ${isActive ? 'filter-tab--active' : ''}`}
                aria-pressed={isActive}
                onClick={() => setSelectedCategory(category.id)}
              >
                <span>{category.title}</span>
                <span className="filter-count">{category.skills.length}</span>
              </button>
            );
          })}
        </div>

        <p className="skills-summary" aria-live="polite">
          Showing {visibleSkillsCount} {visibleSkillsCount === 1 ? 'skill' : 'skills'} across{' '}
          {visibleCategories.length}{' '}
          {visibleCategories.length === 1 ? 'category' : 'categories'}
        </p>

        <div className={`skills-grid ${selectedCategory !== 'all' ? 'skills-grid--filtered' : ''}`}>
          {visibleCategories.map((category, index) => {
            const CategoryIcon = getIcon(category.icon);
            return (
              <motion.article
                key={category.id}
                className="glass-card skill-category-card"
                {...createFadeUp(index * 0.06, 20)}
              >
                <div className="skill-cat-header">
                  <div
                    className={`skill-cat-icon skill-cat-icon--${category.accent}`}
                    aria-hidden="true"
                  >
                    <CategoryIcon size={20} />
                  </div>
                  <div className="skill-cat-heading">
                    <div className="skill-cat-title-row">
                      <h3 className="skill-cat-title">{category.title}</h3>
                      <span className="skill-cat-count" aria-label={`${category.skills.length} items`}>
                        {category.skills.length}
                      </span>
                    </div>
                    <p className="skill-cat-desc">{category.description}</p>
                  </div>
                </div>

                <ul className="skill-chip-list">
                  {category.skills.map((skill) => {
                    const SkillIcon = getIcon(skill.icon);
                    return (
                      <li key={skill.name} className="skill-chip">
                        <SkillIcon aria-hidden="true" />
                        <span>{skill.name}</span>
                      </li>
                    );
                  })}
                </ul>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
