# Assignment 4 – FSD Notes Portal: Search and Download Notes (React + Express)

## Aim
Build a full-stack Notes Portal with an Express.js backend for safe PDF downloads (`GET /files/:file`) and a React frontend for searching and downloading notes.

## Important Note About the PDF Files
The three PDFs currently placed inside `files/` (`FSD-Node.pdf`, `React-Notes.pdf`, `JavaScript-Notes.pdf`) are **valid sample placeholder PDFs** clearly labeled as samples so the download endpoint works immediately out of the box.

To use your actual lecture notes, replace them with your real PDFs keeping the same filenames inside:
```text
MERN_assignments/assignment4/files/
├── FSD-Node.pdf
├── React-Notes.pdf
└── JavaScript-Notes.pdf
```

## Folder Structure
```text
assignment4/
├── server.js               # Express backend (port 5000)
├── package.json            # Backend dependencies (express)
├── files/
│   ├── FSD-Node.pdf        # Sample placeholder PDF
│   ├── React-Notes.pdf     # Sample placeholder PDF
│   └── JavaScript-Notes.pdf# Sample placeholder PDF
├── client/
│   ├── index.html
│   ├── package.json        # Frontend dependencies (react, react-dom, vite)
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       └── App.css
└── README.md
```

## How to Run Backend & Frontend Separately

### Terminal 1 — Start the Express Backend (Port 5000)
```bash
cd MERN_assignments/assignment4
npm install
npm start
```
Backend runs at **`http://localhost:5000`**.

### Terminal 2 — Start the React Frontend (Port 5173)
```bash
cd MERN_assignments/assignment4/client
npm install
npm run dev
```
Open **`http://localhost:5173`** in your browser.

## Backend API Endpoint
- **Method:** `GET`
- **URL:** `http://localhost:5000/files/:file`
- **Example:** `http://localhost:5000/files/FSD-Node.pdf`
- **Behavior:**
  - Valid existing PDF → Triggers file download (`200 OK`, `Content-Disposition: attachment`).
  - Missing PDF → Returns `404 Not Found` JSON message.
  - Non-PDF or unsafe path (`..`, `/`, `\`, null byte) → Returns `400 Bad Request` / `403 Forbidden`.

## How It Works
- **Backend (`server.js`):** Sanitizes the requested filename with `path.basename()`, checks extension `.pdf`, verifies the resolved path stays strictly inside `files/` using `path.resolve()`, checks readability with `fs.access()`, and serves downloads with `res.download()`.
- **Frontend (`client/src/App.jsx`):** Uses `useState` for the search input, `filter()` to match filenames dynamically (case-insensitive), and `map()` to render each note with a safe download link (`http://localhost:5000/files/${encodeURIComponent(file)}`). Displays an empty-state message when no notes match.
