import { motion } from 'framer-motion';
import { Code2, GraduationCap, MapPin, Sparkles } from 'lucide-react';
import { ABOUT_INFO } from '../data/portfolioData';
import '../styles/about.css';

const ICON_MAP = {
  graduationCap: GraduationCap,
  code: Code2,
  mapPin: MapPin,
  sparkles: Sparkles,
};

export default function About() {
  return (
    <section id="about" className="section">
      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
        >
          <span className="section-eyebrow">{ABOUT_INFO.eyebrow}</span>
          <h2 className="section-title">
            About <span className="gradient-accent">Me</span>
          </h2>
          <p className="section-subtitle">
            Combining computer science fundamentals with modern full-stack engineering.
          </p>
        </motion.div>

        <div className="about-layout">
          <motion.article
            className="glass-card about-story"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
          >
            <div>
              <div className="about-story-header" aria-hidden="true">
                <div className="about-terminal-dots">
                  <span />
                  <span />
                  <span />
                </div>
                <span className="about-story-label">hemant.profile.md</span>
              </div>

              <div className="about-paragraphs">
                {ABOUT_INFO.paragraphs.map((paragraph, index) => (
                  <p key={index} className="about-paragraph">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            <div className="about-footer-tags">
              <span className="about-pill">Problem Solving</span>
              <span className="about-pill">Modern Web Apps</span>
              <span className="about-pill">C++ &amp; OOP</span>
              <span className="about-pill">Continuous Learning</span>
            </div>
          </motion.article>

          <div className="about-highlights">
            {ABOUT_INFO.highlights.map((item, index) => {
              const Icon = ICON_MAP[item.icon] || Sparkles;
              return (
                <motion.div
                  key={item.label}
                  className="glass-card info-card"
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.48, delay: index * 0.08 }}
                >
                  <div className="info-card-icon" aria-hidden="true">
                    <Icon size={20} />
                  </div>
                  <div>
                    <p className="info-card-label">{item.label}</p>
                    <h3 className="info-card-value">{item.value}</h3>
                    <p className="info-card-subtext">{item.subtext}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
