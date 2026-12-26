import { motion } from 'framer-motion';
import {
  Atom,
  Boxes,
  Braces,
  Code2,
  Cpu,
  Database,
  FileCode,
  GitBranch,
  Layers,
  Layout,
  Network,
  Palette,
  Server,
  Terminal,
  Workflow,
} from 'lucide-react';
import { SKILL_CATEGORIES } from '../data/portfolioData';
import '../styles/skills.css';

const ICON_MAP = {
  atom: Atom,
  boxes: Boxes,
  braces: Braces,
  code2: Code2,
  cpu: Cpu,
  database: Database,
  fileCode: FileCode,
  gitBranch: GitBranch,
  layers: Layers,
  layout: Layout,
  network: Network,
  palette: Palette,
  server: Server,
  terminal: Terminal,
  workflow: Workflow,
};

export default function Skills() {
  return (
    <section id="skills" className="section">
      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
        >
          <span className="section-eyebrow">Capabilities</span>
          <h2 className="section-title">
            Technical <span className="gradient-accent">Skills</span>
          </h2>
          <p className="section-subtitle">
            Technologies and computer science fundamentals I actively learn, practice, and build with.
          </p>
        </motion.div>

        <div className="skills-grid">
          {SKILL_CATEGORIES.map((category, index) => {
            const CategoryIcon = ICON_MAP[category.icon] || Layers;
            return (
              <motion.article
                key={category.id}
                className="glass-card skill-category-card"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{ duration: 0.5, delay: index * 0.07 }}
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

                <ul className="skill-chip-list" style={{ listStyle: 'none' }}>
                  {category.skills.map((skill) => {
                    const SkillIcon = ICON_MAP[skill.icon] || Code2;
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
