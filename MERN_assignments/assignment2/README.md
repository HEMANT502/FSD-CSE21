# Assignment 2 – RESTful API with Express and MongoDB (CRUD)

## Aim
Build a RESTful CRUD API for student records (`name`, `email`, `rollno`) using Express.js, MongoDB (`StudentDB`), and Mongoose.

## Required Packages
- `express` (`^4.21.2`)
- `mongoose` (`^8.10.1`)
- **Database:** Local MongoDB Server running at `mongodb://127.0.0.1:27017/StudentDB`

## Installation
```bash
cd MERN_assignments/assignment2
npm install
```

## How to Run
Make sure MongoDB is running locally, then:
```bash
npm start
```
Base URL: `http://localhost:5000`

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/students` | Add a new student |
| `GET` | `/students` | Get all students |
| `GET` | `/students/:id` | Get one student by ID |
| `PUT` | `/students/:id` | Update a student by ID |
| `DELETE` | `/students/:id` | Delete a student by ID |

## Sample Requests & Expected Responses

### 1. `POST /students`
**Request JSON:**
```json
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "rollno": 101
}
```
**Expected Response (`201 Created`):**
```json
{
  "message": "Student added successfully",
  "data": {
    "_id": "6770a1b2c3d4e5f678901234",
    "name": "Aarav Sharma",
    "email": "aarav@example.com",
    "rollno": 101,
    "createdAt": "2026-12-29T07:35:00.000Z",
    "updatedAt": "2026-12-29T07:35:00.000Z",
    "__v": 0
  }
}
```

### 2. `GET /students`
**Expected Response (`200 OK`):**
```json
{
  "message": "Students retrieved successfully",
  "count": 1,
  "data": [
    {
      "_id": "6770a1b2c3d4e5f678901234",
      "name": "Aarav Sharma",
      "email": "aarav@example.com",
      "rollno": 101
    }
  ]
}
```

### 3. `GET /students/:id`
- Valid existing ID → `200 OK` with `{ "data": { ... } }`
- Invalid ID format (e.g., `123`) → `400 Bad Request`
- Valid format but missing document → `404 Not Found`

### 4. `PUT /students/:id`
**Request JSON:**
```json
{
  "name": "Aarav Sharma",
  "email": "aarav.updated@example.com",
  "rollno": 102
}
```
Uses `{ new: true, runValidators: true }` so schema validation always runs during updates and the updated document is returned (`200 OK`).

### 5. `DELETE /students/:id`
Removes the matching document and returns `200 OK` with `{ "message": "Student deleted successfully", "data": { ... } }`.

## Testing with Postman / Thunder Client
1. Start the server (`npm start`).
2. Create a `POST` request to `http://localhost:5000/students` with **Body → raw → JSON** using the sample payload above.
3. Copy the returned `_id`.
4. Test `GET /students`, `GET /students/<id>`, `PUT /students/<id>`, and `DELETE /students/<id>`.
5. Test an invalid ID (like `/students/abc`) to confirm the `400` response.
