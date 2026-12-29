# MERN Stack – 4 College Assignments

Complete, beginner-friendly local source code for all 4 MERN / Full Stack Development college assignments.

Each assignment is independent inside its own folder with its own `package.json` and `README.md`.

## Folder Structure

```text
MERN_assignments/
├── .gitignore
├── README.md
├── assignment1/
│   ├── server.js
│   ├── package.json
│   ├── README.md
│   └── public/
│       └── index.html
├── assignment2/
│   ├── server.js
│   ├── package.json
│   └── README.md
├── assignment3/
│   ├── server.js
│   ├── package.json
│   └── README.md
└── assignment4/
    ├── server.js
    ├── package.json
    ├── README.md
    ├── files/
    │   ├── FSD-Node.pdf         (sample placeholder)
    │   ├── React-Notes.pdf      (sample placeholder)
    │   └── JavaScript-Notes.pdf (sample placeholder)
    └── client/
        ├── index.html
        ├── package.json
        ├── vite.config.js
        └── src/
            ├── App.css
            ├── App.jsx
            └── main.jsx
```

## Assignments Overview & Local Run Commands

| # | Folder | Title | Prerequisites | Local Run Command | URL |
|---|---|---|---|---|---|
| 1 | `assignment1/` | Student Registration Form (Express + MongoDB + Mongoose) | Node.js, MongoDB | `cd assignment1 && npm install && npm start` | `http://localhost:5000` |
| 2 | `assignment2/` | RESTful Student CRUD API (Express + MongoDB + Mongoose) | Node.js, MongoDB | `cd assignment2 && npm install && npm start` | `http://localhost:5000/students` |
| 3 | `assignment3/` | Basic GraphQL API + `addStudent` Mutation | Node.js | `cd assignment3 && npm install && npm start` | `http://localhost:4000/graphql` |
| 4 | `assignment4/` | FSD Notes Portal (Express Backend + React Client) | Node.js | Backend: `cd assignment4 && npm install && npm start` · Client: `cd assignment4/client && npm install && npm run dev` | Backend `http://localhost:5000` · UI `http://localhost:5173` |

## Important Notes
- **Port 5000:** Assignments 1, 2, and 4 backend each use port `5000` — stop one server before starting another.
- **MongoDB:** Assignments 1 and 2 connect to `mongodb://127.0.0.1:27017/StudentDB`. Ensure your local MongoDB server is running first.
- **Assignment 4 PDFs:** The PDFs inside `assignment4/files/` are valid sample placeholders clearly labeled as samples. Replace them with your actual course PDFs using the same filenames if desired.
- **Dependencies:** `node_modules/` folders are intentionally omitted. Run `npm install` inside each assignment (and inside `assignment4/client/`) before executing.
