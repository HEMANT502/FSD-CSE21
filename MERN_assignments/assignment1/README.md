# Assignment 1 – Student Registration Form using Express, MongoDB and Mongoose

## Aim
Create a web form that accepts student details (Name, Email, Roll Number) and stores them in MongoDB (`StudentDB`) using Express.js and Mongoose.

## Required Packages
- `express` (`^4.21.2`)
- `mongoose` (`^8.10.1`)
- **Database:** Local MongoDB Server running at `mongodb://127.0.0.1:27017/StudentDB`

## Files
- `server.js` — Express server, Mongoose `Student` schema, and `POST /submit` handler.
- `public/index.html` — HTML registration form.
- `package.json` — Dependencies and start script.

## Installation
```bash
cd MERN_assignments/assignment1
npm install
```

## How to Run
Make sure MongoDB is running locally, then:
```bash
npm start
```
Open **`http://localhost:5000`** in your browser.

## Expected Output
- **Terminal:**
  ```text
  Connected to MongoDB (StudentDB)
  Server running at http://localhost:5000
  ```
- **Browser after submitting the form:**
  ```text
  Student saved successfully!
  ```
- The document is saved in the `students` collection inside `StudentDB`.

## How It Works
1. `express.urlencoded({ extended: true })` parses form data submitted with `method="POST"`.
2. `express.static()` serves `public/index.html` at `http://localhost:5000`.
3. `mongoose.connect('mongodb://127.0.0.1:27017/StudentDB')` connects to MongoDB.
4. `POST /submit` validates the input, creates a new `Student` document, calls `student.save()`, and handles database errors with `try/catch`.
