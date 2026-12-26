import { motion } from 'framer-motion';
import SectionHeader from './SectionHeader';
import { ABOUT_INFO } from '../data/portfolioData';
import { getIcon } from '../data/icons';
import { createFadeUp } from '../utils/motion';
import '../styles/about.css';

export default function About() {
  const defaultTab = ABOUT_INFO.tabs[0];

  return (
    <section id="about" className="section">
      <div className="container">
        <SectionHeader
          eyebrow={ABOUT_INFO.eyebrow}
          title="About"
          accent="Me"
          subtitle={ABOUT_INFO.subtitle}
        />

        <div className="about-layout">
          <motion.article className="glass-card about-story" {...createFadeUp(0, 24)}>
            <div>
              <div className="about-story-header" aria-hidden="true">
                <div className="about-terminal-dots">
                  <span />
                  <span />
                  <span />
                </div>
                <span className="about-story-label">{defaultTab.fileName}</span>
              </div>

              <div className="about-paragraphs">
                {defaultTab.paragraphs.map((paragraph, index) => (
                  <p key={index} className="about-paragraph">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            <div className="about-footer-tags">
              {ABOUT_INFO.tags.map((tag) => (
                <span key={tag} className="about-pill">
                  {tag}
                </span>
              ))}
            </div>
          </motion.article>

          <div className="about-highlights">
            {ABOUT_INFO.highlights.map((item, index) => {
              const Icon = getIcon(item.icon);
              return (
                <motion.div
                  key={item.label}
                  className="glass-card info-card"
                  {...createFadeUp(index * 0.08, 22)}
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
