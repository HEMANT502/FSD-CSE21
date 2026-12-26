import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import SectionHeader from './SectionHeader';
import { SKILL_CATEGORIES, TOTAL_SKILLS_COUNT } from '../data/portfolioData';
import { getIcon } from '../data/icons';
import { EASE_OUT_EXPO } from '../utils/motion';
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
          <AnimatePresence mode="popLayout">
            {visibleCategories.map((category, index) => {
              const CategoryIcon = getIcon(category.icon);
              return (
                <motion.article
                  key={category.id}
                  layout
                  className="glass-card skill-category-card"
                  initial={{ opacity: 0, y: 18, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.28, delay: index * 0.04, ease: EASE_OUT_EXPO }}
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
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
