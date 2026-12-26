import { motion } from 'framer-motion';
import SectionHeader from './SectionHeader';
import { SKILL_CATEGORIES } from '../data/portfolioData';
import { getIcon } from '../data/icons';
import { createFadeUp } from '../utils/motion';
import '../styles/skills.css';

export default function Skills() {
  return (
    <section id="skills" className="section">
      <div className="container">
        <SectionHeader
          eyebrow="Capabilities"
          title="Technical"
          accent="Skills"
          subtitle="Technologies and computer science fundamentals I actively learn, practice, and build with."
        />

        <div className="skills-grid">
          {SKILL_CATEGORIES.map((category, index) => {
            const CategoryIcon = getIcon(category.icon);
            return (
              <motion.article
                key={category.id}
                className="glass-card skill-category-card"
                {...createFadeUp(index * 0.07, 24)}
              >
                <div className="skill-cat-header">
                  <div
                    className={`skill-cat-icon skill-cat-icon--${category.accent}`}
                    aria-hidden="true"
                  >
                    <CategoryIcon size={20} />
                  </div>
                  <div>
                    <h3 className="skill-cat-title">{category.title}</h3>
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
