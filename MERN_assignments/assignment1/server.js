// Assignment 1: Student Registration Form using Express, MongoDB and Mongoose

const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
const PORT = 5000;
const MONGO_URI = 'mongodb://127.0.0.1:27017/StudentDB';

// Middleware to parse URL-encoded HTML form data
app.use(express.urlencoded({ extended: true }));

// Serve static files from the public folder
app.use(express.static(path.join(__dirname, 'public')));

// Define the Student schema and model
const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    trim: true,
  },
  rollno: {
    type: Number,
    required: true,
  },
});

const Student = mongoose.model('Student', studentSchema);

// Home route: serve the registration form
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Handle form submission
app.post('/submit', async (req, res) => {
  try {
    const { name, email, rollno } = req.body;

    // Basic input validation
    if (!name || !email || !rollno) {
      return res
        .status(400)
        .send('<h2>Please fill in Name, Email, and Roll Number.</h2><a href="/">Go back</a>');
    }

    const parsedRollNo = Number(rollno);
    if (Number.isNaN(parsedRollNo)) {
      return res
        .status(400)
        .send('<h2>Roll Number must be a valid number.</h2><a href="/">Go back</a>');
    }

    // Create and save the student document in MongoDB
    const student = new Student({
      name: name.trim(),
      email: email.trim(),
      rollno: parsedRollNo,
    });

    await student.save();

    console.log('Saved student:', student);
    return res
      .status(201)
      .send('<h2>Student saved successfully!</h2><p><a href="/">Register another student</a></p>');
  } catch (error) {
    console.error('Database error while saving student:', error.message);
    return res
      .status(500)
      .send('<h2>Error saving student to database. Please try again.</h2><a href="/">Go back</a>');
  }
});

// Connect to MongoDB, then start the server
async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB (StudentDB)');

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error.message);
    process.exit(1);
  }
}

startServer();
