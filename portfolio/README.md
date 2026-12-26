# Hemant Kumar Thakur — Developer Portfolio

A dark futuristic, responsive personal developer portfolio built with **React**, **Vite**, **Framer Motion**, **Lucide React**, and modular CSS.

## Project Structure

```text
portfolio/
├── public/
│   ├── avatar.png
│   ├── favicon.svg
│   ├── project-billing.jpg
│   ├── project-lost-found.jpg
│   └── project-tansen.jpg
├── src/
│   ├── components/
│   │   ├── About.jsx
│   │   ├── BackgroundEffects.jsx
│   │   ├── Contact.jsx
│   │   ├── Education.jsx
│   │   ├── Footer.jsx
│   │   ├── Hero.jsx
│   │   ├── Navbar.jsx
│   │   ├── Projects.jsx
│   │   └── Skills.jsx
│   ├── data/
│   │   └── portfolioData.js
│   ├── hooks/
│   │   └── useResumeDownload.js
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
│   ├── App.jsx
│   └── main.jsx
├── .env.example
├── index.html
├── package.json
└── vite.config.js
```

## Quick Start

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Build for production
npm run build

# Preview the production build locally
npm run preview
```

## Customization Guide

All personal details, skills, projects, education, social links, and contact settings live in one file: **`src/data/portfolioData.js`**.

### 1. Update Personal Info & Social Links
Edit `PERSONAL_INFO` in `src/data/portfolioData.js`:
- `linkedinUrl`: Currently empty (`""`), so LinkedIn stays hidden. Add your full URL (e.g. `"https://www.linkedin.com/in/your-handle"`) when ready.
- `githubUrl`, `email`, `title`, `typingRoles`, `heroIntro`, etc.

### 2. Add Your Resume
Place your PDF resume at:
```text
public/resume.pdf
```
No code change is needed — the **Resume** buttons automatically verify whether `public/resume.pdf` exists and trigger a download when found. Until then, visitors see a helpful dialog with an email request shortcut.

### 3. Add Project GitHub or Live Demo Links
Inside `PROJECTS` in `src/data/portfolioData.js`, set `githubUrl` or `liveUrl` on any project:
```js
githubUrl: 'https://github.com/HEMANT502/your-repo',
liveUrl: 'https://your-project.vercel.app',
```
Buttons appear automatically only when a URL is present.

### 4. Connect the Contact Form (Optional)
The contact form validates inputs on the client. To send real emails without building a backend:
1. Create a form endpoint on [Formspree](https://formspree.io) (or a compatible JSON POST endpoint).
2. Copy `.env.example` to `.env` and add your endpoint URL:
   ```env
   VITE_CONTACT_ENDPOINT=https://formspree.io/f/your-form-id
   ```
3. Restart the dev server or redeploy.

Until configured, submitting the form transparently informs visitors that no email backend is connected yet and provides a one-click pre-filled email draft button.

## Deploy on Vercel

1. Push this project to a GitHub repository.
2. Go to [vercel.com](https://vercel.com) and click **Add New → Project**.
3. Import your GitHub repository.
4. Vercel auto-detects **Vite** (`Build Command: npm run build`, `Output Directory: dist`).
5. *(Optional)* Add `VITE_CONTACT_ENDPOINT` under **Settings → Environment Variables**.
6. Click **Deploy**.
