# Full Stack Development (FSD) – Lab Experiments (1 to 10)

This folder contains **10 independent, beginner-friendly Full Stack Development lab experiments** implemented with **Node.js, JavaScript, Express.js, GraphQL, and MongoDB (Mongoose)**.

Each experiment lives in its own folder (`exp1` to `exp10`) with its own `README.md` and (where required) its own `package.json`.

## Prerequisites
- **Node.js:** v16+ recommended (v18+ for Experiment 10)
- **npm:** Comes bundled with Node.js
- **MongoDB / `mongosh`:** Required only for **Experiments 9 & 10** (Local MongoDB Community Server or free MongoDB Atlas cluster)
- **Postman / Thunder Client / `curl`:** Helpful for testing APIs in **Experiments 5, 6, 7, and 10**

## Folder Structure

```text
experiment/
├── .gitignore
├── README.md
├── exp1/
│   ├── index.js
│   └── README.md
├── exp2/
│   ├── index.js
│   └── README.md
├── exp3/
│   ├── index.js
│   └── README.md
├── exp4/
│   ├── index.js
│   └── README.md
├── exp5/
│   ├── index.js
│   └── README.md
├── exp6/
│   ├── index.js
│   ├── package.json
│   └── README.md
├── exp7/
│   ├── server.js
│   ├── package.json
│   └── README.md
├── exp8/
│   ├── public/
│   │   ├── index.html
│   │   ├── about.html
│   │   └── contact.html
│   ├── server.js
│   ├── package.json
│   └── README.md
├── exp9/
│   ├── commands.js
│   └── README.md
└── exp10/
    ├── config/
    │   └── db.js
    ├── models/
    │   └── Student.js
    ├── routes/
    │   └── studentRoutes.js
    ├── .env.example
    ├── .gitignore
    ├── package.json
    ├── server.js
    └── README.md
```

## Summary of All 10 Experiments

| # | Folder | Title | Packages Needed | Run Command |
|---|---|---|---|---|
| 1 | `exp1/` | Custom EventEmitter (`greet`, `exit`) | None (built-in `events`) | `cd exp1 && node index.js` |
| 2 | `exp2/` | DOM-like Event Handling in Node.js | None (built-in `events`) | `cd exp2 && node index.js` |
| 3 | `exp3/` | Visualize the Node.js Event Loop | None (built-in `fs`) | `cd exp3 && node index.js` |
| 4 | `exp4/` | File CRUD Operations (`fs` module) | None (built-in `fs`, `path`) | `cd exp4 && node index.js` |
| 5 | `exp5/` | Basic HTTP Server (`Hello World`) | None (built-in `http`) | `cd exp5 && node index.js` |
| 6 | `exp6/` | Basic GraphQL API | `express`, `express-graphql`, `graphql@16` | `cd exp6 && npm install && npm start` |
| 7 | `exp7/` | REST API Routes (In-Memory Array) | `express` | `cd exp7 && npm install && npm start` |
| 8 | `exp8/` | Express Server Serving HTML Files (`fs`) | `express` | `cd exp8 && npm install && npm start` |
| 9 | `exp9/` | MongoDB Database & CRUD (`studentDB.students`) | MongoDB + `mongosh` | `cd exp9 && mongosh < commands.js` |
| 10 | `exp10/` | REST API Using Express.js & MongoDB | `express`, `mongoose`, `dotenv` | `cd exp10 && npm install && cp .env.example .env && npm start` |

## Default Server Ports
- **exp5** (Basic HTTP Server): `http://localhost:3000/`
- **exp6** (GraphQL + GraphiQL): `http://localhost:4000/graphql`
- **exp7** (REST API In-Memory): `http://localhost:3001/items`
- **exp8** (Express HTML Pages): `http://localhost:3002/` (`/`, `/about`, `/contact`)
- **exp10** (REST API + MongoDB): `http://localhost:5000/students`

## Notes
- `node_modules/` and `.env` files are intentionally excluded from this folder. Install dependencies inside each individual experiment directory (`exp6`, `exp7`, `exp8`, `exp10`) before running them.
- Refer to each experiment's own `README.md` for full aim, sample requests/responses, expected outputs, and explanations.
