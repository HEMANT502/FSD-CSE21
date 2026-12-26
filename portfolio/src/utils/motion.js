/**
 * Shared Framer Motion configuration presets.
 * Keeping easing curves and viewport thresholds centralized ensures
 * consistent, calm motion across every portfolio section.
 */

export const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

export const SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 380,
  damping: 32,
};

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.2,
};

export const VIEWPORT_HEADER = {
  once: true,
  amount: 0.25,
};

export const FADE_UP_HEADER = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: VIEWPORT_HEADER,
  transition: { duration: 0.52, ease: EASE_OUT_EXPO },
};

export const createFadeUp = (delay = 0, y = 24) => ({
  initial: { opacity: 0, y },
  whileInView: { opacity: 1, y: 0 },
  viewport: VIEWPORT_ONCE,
  transition: { duration: 0.52, delay, ease: EASE_OUT_EXPO },
});
