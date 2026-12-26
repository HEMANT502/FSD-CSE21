# Hemant Kumar Thakur — Developer Portfolio

A dark futuristic, responsive personal developer portfolio built with **React 19**, **Vite 6**, **Framer Motion**, **Lucide React**, and modular CSS.

## Highlights

- **Dark Futuristic Glassmorphic Aesthetic** — Midnight navy canvas (`#080a12`) accented with purple (`#8b5cf6`), electric blue (`#3b82f6`), cyan highlights, subtle grid texture, and a visibility-aware particle canvas.
- **Modular Architecture** — Cleanly decomposed components (`TansenShowcase`, `ProjectCard`, `ProjectModal`, `SectionHeader`, `StatusBadge`, `Modal`, `Toast`, `ErrorBoundary`, `ScrollProgress`, `BackToTopFab`), shared hooks, and pure utility modules.
- **Interactive Experience**:
  - Sticky navigation bar with scroll progress bar, active section tracking, and focus-managed mobile drawer.
  - Hero typewriter role indicator with live `prefers-reduced-motion` support and authentic portfolio snapshot counters derived from data.
  - About section with keyboard-accessible profile tabs (`Overview`, `Focus Areas`, `Approach`) and roving arrow-key focus.
  - Skills section with interactive category filters, count badges, and `AnimatePresence` layout transitions.
  - Projects section with status filtering (`All Projects`, `Completed`, `In Development`), dedicated Tansen mood atmosphere showcase with decorative soundwave motion toggle, and a keyboard-navigable project details modal.
  - Education timeline with academic snapshot metadata and pursuing status badge.
  - Contact form with blur-triggered validation, live character counter, honeypot field, resilient clipboard copy fallback, form reset, toast notifications, and `AbortController` submission timeout.
- **Accessibility & SEO** — Skip link, semantic landmarks, `aria-current="location"`, focus-trapped dialogs with focus restoration, reference-counted body scroll lock, reduced-motion coverage, touch target sizing, Open Graph & Twitter Card metadata, JSON-LD `Person` schema, `robots.txt`, `manifest.webmanifest`, and `<noscript>` fallback.
- **Performance** — Vite manual chunk splitting (`react-vendor`, `motion-vendor`, `icons-vendor`), DPR-aware canvas paused when tab is hidden, lazy-loaded project imagery, eager high-priority hero avatar, and resized/compressed public assets (~68% smaller payload).

## Project Structure

```text
portfolio/
├── public/
│   ├── avatar.png
│   ├── favicon.svg
│   ├── manifest.webmanifest
│   ├── project-billing.jpg
│   ├── project-lost-found.jpg
│   ├── project-tansen.jpg
│   └── robots.txt
├── src/
│   ├── components/
│   │   ├── About.jsx
│   │   ├── BackToTopFab.jsx
│   │   ├── BackgroundEffects.jsx
│   │   ├── Contact.jsx
│   │   ├── Education.jsx
│   │   ├── ErrorBoundary.jsx
│   │   ├── Footer.jsx
│   │   ├── Hero.jsx
│   │   ├── Modal.jsx
│   │   ├── Navbar.jsx
│   │   ├── ProjectCard.jsx
│   │   ├── ProjectModal.jsx
│   │   ├── Projects.jsx
│   │   ├── ScrollProgress.jsx
│   │   ├── SectionHeader.jsx
│   │   ├── Skills.jsx
│   │   ├── StatusBadge.jsx
│   │   ├── TansenShowcase.jsx
│   │   └── Toast.jsx
│   ├── data/
│   │   ├── icons.js
│   │   └── portfolioData.js
│   ├── hooks/
│   │   ├── useActiveSection.js
│   │   ├── useResumeDownload.js
│   │   └── useTypingEffect.js
│   ├── styles/
│   │   ├── about.css
│   │   ├── contact.css
│   │   ├── education.css
│   │   ├── footer.css
│   │   ├── global.css
│   │   ├── hero.css
│   │   ├── navbar.css
│   │   ├── projects.css
│   │   └── skills.css
│   ├── utils/
│   │   ├── contact.js
│   │   ├── motion.js
│   │   └── scroll.js
│   ├── App.jsx
│   └── main.jsx
├── tests/
│   └── contact.test.mjs
├── .env.example
├── CHANGELOG.md
├── index.html
├── package.json
└── vite.config.js
```

## Quick Start

```bash
cd portfolio

# Install dependencies
npm install

# Start development server
npm run dev

# Run unit tests (Node built-in test runner)
npm test

# Build for production
npm run build

# Preview production build locally
npm run preview
```

## Customization Guide

All personal details, skills, projects, Tansen mood themes, education, social links, and contact settings live in **`src/data/portfolioData.js`**.

### 1. Personal Info & Social Links
Edit `PERSONAL_INFO` in `src/data/portfolioData.js`. Leave `linkedinUrl` empty (`""`) until a real URL is ready so it stays hidden.

### 2. Resume Download
Place your PDF resume at `public/resume.pdf`. The app verifies the file exists with a `HEAD` request and validates its content-type before triggering a download. Until present, visitors see an accessible dialog with a pre-filled email request link.

### 3. Project Links
Set `githubUrl` or `liveUrl` on any item in `PROJECTS` when a real URL is ready. Link buttons appear automatically only when populated.

### 4. Contact Form Endpoint (Optional)
1. Create a form endpoint (e.g., [Formspree](https://formspree.io)).
2. Copy `.env.example` to `.env` and set:
   ```env
   VITE_CONTACT_ENDPOINT=https://formspree.io/f/your-form-id
   ```
3. Restart the dev server or redeploy.

When unconfigured, submitting validates inputs and clearly informs visitors that no backend is connected, offering a one-click pre-filled email draft button instead.
