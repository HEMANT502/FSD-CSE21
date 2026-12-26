import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import SectionHeader from './SectionHeader';
import { ABOUT_INFO, PERSONAL_INFO } from '../data/portfolioData';
import { getIcon } from '../data/icons';
import { EASE_OUT_EXPO, createFadeUp } from '../utils/motion';
import '../styles/about.css';

export default function About() {
  const [activeTabId, setActiveTabId] = useState(ABOUT_INFO.tabs[0].id);
  const tabRefs = useRef([]);
  const activeTab =
    ABOUT_INFO.tabs.find((tab) => tab.id === activeTabId) || ABOUT_INFO.tabs[0];

  const selectTabByIndex = (nextIndex) => {
    const nextTab = ABOUT_INFO.tabs[nextIndex];
    if (!nextTab) return;
    setActiveTabId(nextTab.id);
    tabRefs.current[nextIndex]?.focus();
  };

  const handleTabKeyDown = (event, index) => {
    const { tabs } = ABOUT_INFO;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      selectTabByIndex((index + 1) % tabs.length);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      selectTabByIndex((index - 1 + tabs.length) % tabs.length);
    } else if (event.key === 'Home') {
      event.preventDefault();
      selectTabByIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      selectTabByIndex(tabs.length - 1);
    }
  };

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
              <div className="about-story-topbar">
                <div className="about-story-header" aria-hidden="true">
                  <div className="about-terminal-dots">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="about-story-label">{activeTab.fileName}</span>
                </div>

                <div className="about-tabs" role="tablist" aria-label="Profile sections">
                  {ABOUT_INFO.tabs.map((tab, index) => {
                    const isSelected = tab.id === activeTab.id;
                    return (
                      <button
                        key={tab.id}
                        ref={(el) => {
                          tabRefs.current[index] = el;
                        }}
                        id={`about-tab-${tab.id}`}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        aria-controls={`about-panel-${tab.id}`}
                        tabIndex={isSelected ? 0 : -1}
                        className={`about-tab ${isSelected ? 'about-tab--active' : ''}`}
                        onClick={() => setActiveTabId(tab.id)}
                        onKeyDown={(e) => handleTabKeyDown(e, index)}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab.id}
                  id={`about-panel-${activeTab.id}`}
                  role="tabpanel"
                  aria-labelledby={`about-tab-${activeTab.id}`}
                  className="about-paragraphs"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                >
                  {activeTab.paragraphs.map((paragraph, index) => (
                    <p key={index} className="about-paragraph">
                      {paragraph}
                    </p>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="about-card-footer">
              <div className="about-meta-line">
                <span>{PERSONAL_INFO.collegeFull}</span>
                <span aria-hidden="true">·</span>
                <span>{PERSONAL_INFO.degree}</span>
              </div>
              <div className="about-footer-tags">
                {ABOUT_INFO.tags.map((tag) => (
                  <span key={tag} className="about-pill">
                    {tag}
                  </span>
                ))}
              </div>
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
