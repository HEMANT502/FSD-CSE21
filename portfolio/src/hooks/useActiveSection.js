import { useEffect, useState } from 'react';

/**
 * Tracks the currently visible section ID for navigation highlighting.
 * Falls back cleanly to the first section at the very top and the last
 * section when scrolled to the bottom of the document.
 */
export function useActiveSection(sectionIds) {
  const [activeSection, setActiveSection] = useState(sectionIds[0] || 'home');

  useEffect(() => {
    const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
    if (sections.length === 0) return undefined;

    const handleScrollBoundary = () => {
      if (window.scrollY < 100) {
        setActiveSection(sectionIds[0]);
        return;
      }

      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        setActiveSection(sectionIds[sectionIds.length - 1]);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 100) return;

        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-28% 0px -48% 0px',
        threshold: [0.08, 0.2, 0.4, 0.65],
      }
    );

    sections.forEach((section) => observer.observe(section));
    window.addEventListener('scroll', handleScrollBoundary, { passive: true });
    handleScrollBoundary();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScrollBoundary);
    };
  }, [sectionIds]);

  return activeSection;
}
