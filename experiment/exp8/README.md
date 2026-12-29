# Experiment 8: Express.js Server Serving HTML Files

## Aim
Create an Express.js server that reads and serves separate HTML pages (`/`, `/about`, `/contact`) from a `public/` folder using the Node.js `fs` module, with proper error handling.

## Required Packages
- `express` (`^4.21.2`)
- **Node.js version:** Node.js 16+ recommended.

## Files
- `package.json` — Dependencies and start script.
- `server.js` — Express routes reading files via `fs.readFile()`.
- `public/index.html` — Home page.
- `public/about.html` — About page.
- `public/contact.html` — Contact page.

## Installation
```bash
cd experiment/exp8
npm install
```

## How to Run
```bash
npm start
```

Open these URLs in your browser:
- `http://localhost:3002/` → Home Page
- `http://localhost:3002/about` → About Page
- `http://localhost:3002/contact` → Contact Page

## Expected Output
- Each route returns HTTP `200` with its corresponding HTML page and navigation links.
- Unknown routes return HTTP `404` with a link back to Home.
- If a requested HTML file cannot be read, the server logs the error and returns HTTP `500` with a readable error message.

## How It Works
1. `serveHtmlFile(res, fileName)` builds a safe path using `path.join(__dirname, 'public', fileName)`.
2. `fs.readFile(filePath, 'utf8', callback)` reads the HTML file asynchronously.
3. On error, it responds with status `500` and a clear error message.
4. On success, it responds with status `200`, `Content-Type: text/html`, and the HTML content.
