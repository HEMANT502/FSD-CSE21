import { motion } from 'framer-motion';
import { Calendar, GraduationCap, MapPin } from 'lucide-react';
import SectionHeader from './SectionHeader';
import { EDUCATION } from '../data/portfolioData';
import { createFadeUp } from '../utils/motion';
import '../styles/education.css';

export default function Education() {
  return (
    <section id="education" className="section">
      <div className="container">
        <SectionHeader
          eyebrow="Academic Path"
          title="My"
          accent="Education"
          subtitle="Building strong theoretical roots alongside practical software engineering experience."
        />

        <ol className="education-timeline">
          {EDUCATION.map((entry, index) => (
            <motion.li
              key={entry.id}
              className="education-item"
              {...createFadeUp(index * 0.1, 20)}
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

                  <div className="education-badge-group">
                    {entry.status && (
                      <span className="education-status-pill">
                        <span className="status-dot" aria-hidden="true" />
                        <span>{entry.status}</span>
                      </span>
                    )}
                    <span className="education-year-badge">
                      <Calendar size={14} aria-hidden="true" />
                      <span>{entry.period}</span>
                    </span>
                  </div>
                </div>

                <div className="education-meta">
                  <span className="education-meta-item">
                    <MapPin size={15} aria-hidden="true" />
                    <span>{entry.location}</span>
                  </span>
                </div>

                <p className="education-summary">{entry.summary}</p>

                <dl className="education-snapshot">
                  <div className="education-snapshot-cell">
                    <dt>Institution</dt>
                    <dd>{entry.shortInstitution || entry.institution}</dd>
                  </div>
                  <div className="education-snapshot-cell">
                    <dt>Current Year</dt>
                    <dd>{entry.period}</dd>
                  </div>
                  <div className="education-snapshot-cell">
                    <dt>Core Areas</dt>
                    <dd>{entry.focus?.length || 0} Topics</dd>
                  </div>
                </dl>

                {entry.focus?.length > 0 && (
                  <div className="education-focus-wrap">
                    <p className="education-focus-label">Core Focus Areas</p>
                    <ul className="education-focus-list">
                      {entry.focus.map((topic) => (
                        <li key={topic} className="education-focus-chip">
                          {topic}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
