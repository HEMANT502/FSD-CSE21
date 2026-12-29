// Assignment 2: RESTful API with Express and MongoDB (CRUD)

const express = require('express');
const mongoose = require('mongoose');

const app = express();
const PORT = 5000;
const MONGO_URI = 'mongodb://127.0.0.1:27017/StudentDB';

// Middleware to parse incoming JSON request bodies
app.use(express.json());

// Student Schema with required fields
const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
    },
    rollno: {
      type: Number,
      required: [true, 'Roll number is required'],
    },
  },
  {
    timestamps: true,
  }
);

const Student = mongoose.model('Student', studentSchema);

// Helper to check for valid MongoDB ObjectId
function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// POST /students - Add a new student
app.post('/students', async (req, res) => {
  try {
    const { name, email, rollno } = req.body;
    const student = await Student.create({ name, email, rollno });

    return res.status(201).json({
      message: 'Student added successfully',
      data: student,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        message: 'Validation error',
        error: error.message,
      });
    }
    return res.status(500).json({
      message: 'Error creating student',
      error: error.message,
    });
  }
});

// GET /students - Get all students
app.get('/students', async (req, res) => {
  try {
    const students = await Student.find();
    return res.status(200).json({
      message: 'Students retrieved successfully',
      count: students.length,
      data: students,
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Error fetching students',
      error: error.message,
    });
  }
});

// GET /students/:id - Get one student by ID
app.get('/students/:id', async (req, res) => {
  const { id } = req.params;

  if (!isValidId(id)) {
    return res.status(400).json({ message: 'Invalid student ID format' });
  }

  try {
    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    return res.status(200).json({ data: student });
  } catch (error) {
    return res.status(500).json({
      message: 'Error fetching student',
      error: error.message,
    });
  }
});

// PUT /students/:id - Update a student by ID (with runValidators: true)
app.put('/students/:id', async (req, res) => {
  const { id } = req.params;

  if (!isValidId(id)) {
    return res.status(400).json({ message: 'Invalid student ID format' });
  }

  try {
    const { name, email, rollno } = req.body;
    const updatedStudent = await Student.findByIdAndUpdate(
      id,
      { name, email, rollno },
      { new: true, runValidators: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({ message: 'Student not found' });
    }

    return res.status(200).json({
      message: 'Student updated successfully',
      data: updatedStudent,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        message: 'Validation error',
        error: error.message,
      });
    }
    return res.status(500).json({
      message: 'Error updating student',
      error: error.message,
    });
  }
});

// DELETE /students/:id - Delete a student by ID
app.delete('/students/:id', async (req, res) => {
  const { id } = req.params;

  if (!isValidId(id)) {
    return res.status(400).json({ message: 'Invalid student ID format' });
  }

  try {
    const deletedStudent = await Student.findByIdAndDelete(id);
    if (!deletedStudent) {
      return res.status(404).json({ message: 'Student not found' });
    }

    return res.status(200).json({
      message: 'Student deleted successfully',
      data: deletedStudent,
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Error deleting student',
      error: error.message,
    });
  }
});

// Connect to MongoDB, then start server
async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB (StudentDB)');

    app.listen(PORT, () => {
      console.log(`REST API server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error.message);
    process.exit(1);
  }
}

startServer();
