import { motion } from 'framer-motion';
import { FADE_UP_HEADER } from '../utils/motion';

export default function SectionHeader({ eyebrow, title, accent, subtitle, titleAfter, useGradientText = false }) {
  return (
    <motion.div className="section-header" {...FADE_UP_HEADER}>
      {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}
      <h2 className="section-title">
        {useGradientText ? (
          <span className="gradient-text">{title}</span>
        ) : (
          <>
            {title}{' '}
            {accent && <span className="gradient-accent">{accent}</span>}
            {titleAfter ? ` ${titleAfter}` : null}
          </>
        )}
      </h2>
      {subtitle && <p className="section-subtitle">{subtitle}</p>}
    </motion.div>
  );
}
