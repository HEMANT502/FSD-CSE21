# Changelog

All notable improvements made to the `portfolio/` application inside `FSD-CSE21`.

## Architecture & Reusable Components
- Added shared Framer Motion presets (`src/utils/motion.js`) and reduced-motion-aware scroll/lock helpers (`src/utils/scroll.js`).
- Added reusable `SectionHeader`, `StatusBadge`, `Modal` (with Tab/Shift+Tab focus trap and focus restoration), `ErrorBoundary`, `Toast`, `ScrollProgress`, and `BackToTopFab`.
- Centralized shared Lucide icon lookup in `src/data/icons.js` and deduplicated personal/college metadata constants in `src/data/portfolioData.js`.

## Visual, Motion & Performance Improvements
- Refined dark futuristic design tokens, z-index scale, contrast, scrollbar styling (including Firefox), and ambient vignette depth.
- Optimized `BackgroundEffects` canvas with capped DPR scaling, debounced resize, mobile-aware particle counts, `visibilitychange` pausing, and live reduced-motion listener.
- Configured Vite `manualChunks` splitting for `react-vendor`, `motion-vendor`, and `icons-vendor`.
- Resized `public/avatar.png` (`4080x2296` → `1280x720`, `871 KB` → `255 KB`) and compressed project images (total public image payload reduced by ~68%).

## Section Enhancements
- **Navbar**: Added `ScrollProgress` reading bar, `aria-current="location"` semantics, mobile drawer focus management & resize auto-close, and top/bottom boundary tracking via `useActiveSection`.
- **Hero**: Extracted `useTypingEffect` hook with live reduced-motion support, added authentic portfolio overview snapshot derived from data, and improved avatar loading (`fetchPriority="high"`, `decoding="async"`).
- **About**: Added keyboard-accessible profile tabs (`Overview`, `Focus Areas`, `Approach`) with roving arrow-key focus and academic metadata footer.
- **Skills**: Added category filter tabs, skill count badges, accessible live filter summary, and `AnimatePresence` layout transitions.
- **Projects & Tansen**: Decomposed monolithic `Projects.jsx` into `TansenShowcase`, `ProjectCard`, and `ProjectModal`. Added status filter bar, project modal pager with arrow-key navigation, Tansen mood descriptions/palette hints with keyboard radio controls, and a decorative wave motion toggle.
- **Education**: Migrated to semantic `<ol>` timeline with `Currently Pursuing` status badge and structured academic snapshot grid.
- **Contact**: Extracted pure `validateContactForm`, `buildMailtoUrl`, and `isHoneypotTriggered` helpers (`src/utils/contact.js`). Added blur-triggered validation, live character counter, honeypot field, resilient clipboard copy fallback, form reset button, toast feedback, and `AbortController` timeout.
- **Footer**: Expanded into a responsive 4-column layout with quick project jump links and shared scroll utilities.

## Accessibility, SEO & Testing
- Hardened `useResumeDownload` with `AbortController` timeout and unmount guards.
- Added Open Graph, Twitter Card, JSON-LD `Person` structured data, `robots.txt`, `manifest.webmanifest`, and `<noscript>` fallback.
- Added 15 automated unit tests (`npm test`) using Node's built-in test runner covering contact validation, mailto encoding, honeypot detection, and static asset integrity.
