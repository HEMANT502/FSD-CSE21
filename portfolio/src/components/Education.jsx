import { motion } from 'framer-motion';
import { Calendar, GraduationCap, MapPin } from 'lucide-react';
import { EDUCATION } from '../data/portfolioData';
import '../styles/education.css';

export default function Education() {
  return (
    <section id="education" className="section">
      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
        >
          <span className="section-eyebrow">Academic Path</span>
          <h2 className="section-title">
            My <span className="gradient-accent">Education</span>
          </h2>
          <p className="section-subtitle">
            Building strong theoretical roots alongside practical software engineering experience.
          </p>
        </motion.div>

        <div className="education-timeline">
          {EDUCATION.map((entry, index) => (
            <motion.div
              key={entry.id}
              className="education-item"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, delay: index * 0.1 }}
            >
              <span className="education-marker" aria-hidden="true" />

              <article className="glass-card education-card">
                <div className="education-top">
                  <div className="education-heading-wrap">
                    <div className="education-icon" aria-hidden="true">
                      <GraduationCap size={22} />
                    </div>
                    <div>
                      <h3 className="education-degree">{entry.degree}</h3>
                      <p className="education-institution">{entry.institution}</p>
                    </div>
                  </div>

                  <span className="education-year-badge">
                    <Calendar size={14} aria-hidden="true" />
                    <span>{entry.period}</span>
                  </span>
                </div>

                <div className="education-meta">
                  <span className="education-meta-item">
                    <MapPin size={15} aria-hidden="true" />
                    <span>{entry.location}</span>
                  </span>
                </div>

                <p className="education-summary">{entry.summary}</p>

                {entry.focus?.length > 0 && (
                  <div className="education-focus-wrap">
                    <p className="education-focus-label">Core Focus Areas</p>
                    <div className="education-focus-list">
                      {entry.focus.map((topic) => (
                        <span key={topic} className="education-focus-chip">
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
