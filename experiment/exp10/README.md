# Experiment 10: REST API Using Express.js and MongoDB

## Aim
Build a complete CRUD REST API using **Express.js**, **MongoDB**, and **Mongoose** with proper schema validation, modular structure, and JSON error handling.

## Required Packages
- `express` (`^4.21.2`)
- `mongoose` (`^8.10.1`)
- `dotenv` (`^16.4.7`)
- **Database:** Local MongoDB Server **OR** MongoDB Atlas.
- **Node.js version:** Node.js 18+ recommended.

## Files
```text
exp10/
├── config/
│   └── db.js              # Mongoose connection helper
├── models/
│   └── Student.js         # Student schema & model
├── routes/
│   └── studentRoutes.js   # POST, GET, PUT, DELETE routes
├── server.js              # Express app entry point
├── .env.example           # Sample environment configuration
├── .gitignore
├── package.json
└── README.md
```

## Installation & Configuration
```bash
cd experiment/exp10
npm install
cp .env.example .env
```
Edit `.env` if you are using MongoDB Atlas or a custom port:
```env
MONGO_URI=mongodb://127.0.0.1:27017/studentDB
PORT=5000
```

## How to Run
Ensure MongoDB is running (or Atlas URI is set in `.env`), then:
```bash
npm start
```
Base URL: `http://localhost:5000`

## API Endpoints

| HTTP Method | Endpoint | Functionality |
|---|---|---|
| `POST` | `/students` | Add a new student |
| `GET` | `/students` | Retrieve all students |
| `PUT` | `/students/:id` | Update a student by ID |
| `DELETE` | `/students/:id` | Delete a student by ID |

### Sample Requests & Expected Responses

#### 1. `POST /students`
**Request JSON:**
```json
{
  "name": "Aarav Sharma",
  "age": 20,
  "branch": "CSE",
  "year": 2
}
```
**Expected Response JSON (`201 Created`):**
```json
{
  "message": "Student added successfully",
  "data": {
    "_id": "6770a1b2c3d4e5f678901234",
    "name": "Aarav Sharma",
    "age": 20,
    "branch": "CSE",
    "year": 2,
    "createdAt": "2026-12-29T07:30:00.000Z",
    "updatedAt": "2026-12-29T07:30:00.000Z",
    "__v": 0
  }
}
```

#### 2. `GET /students`
**Expected Response JSON (`200 OK`):**
```json
{
  "message": "Students retrieved successfully",
  "count": 1,
  "data": [
    {
      "_id": "6770a1b2c3d4e5f678901234",
      "name": "Aarav Sharma",
      "age": 20,
      "branch": "CSE",
      "year": 2
    }
  ]
}
```

#### 3. `PUT /students/:id`
**Request JSON:**
```json
{
  "age": 21,
  "year": 3
}
```
**Expected Response JSON (`200 OK`):**
```json
{
  "message": "Student updated successfully",
  "data": {
    "_id": "6770a1b2c3d4e5f678901234",
    "name": "Aarav Sharma",
    "age": 21,
    "branch": "CSE",
    "year": 3
  }
}
```

#### 4. `DELETE /students/:id`
**Expected Response JSON (`200 OK`):**
```json
{
  "message": "Student deleted successfully",
  "data": {
    "_id": "6770a1b2c3d4e5f678901234",
    "name": "Aarav Sharma",
    "age": 21,
    "branch": "CSE",
    "year": 3
  }
}
```

## Testing with Postman / Thunder Client
1. Start the server with `npm start`.
2. Send `POST http://localhost:5000/students` with **Body → raw → JSON**.
3. Copy the returned `_id` value.
4. Test `GET http://localhost:5000/students`.
5. Test `PUT http://localhost:5000/students/<id>` with updated JSON fields.
6. Test `DELETE http://localhost:5000/students/<id>`.
7. Try an invalid ID (e.g. `123`) to verify it cleanly returns `400 Bad Request`.

## How It Works
- `config/db.js` connects Mongoose to MongoDB using `MONGO_URI` from `.env`.
- `models/Student.js` defines the `Student` schema with field validation (`required`, `min`, `max`, `trim`) and timestamps.
- `routes/studentRoutes.js` validates `ObjectId` format, handles `ValidationError` (`400`), missing documents (`404`), and server errors (`500`).
- `server.js` connects to MongoDB before starting Express so requests never arrive before the database is ready.
