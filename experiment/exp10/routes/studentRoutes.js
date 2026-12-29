// Express Router defining CRUD endpoints for /students

const express = require('express');
const mongoose = require('mongoose');
const Student = require('../models/Student');

const router = express.Router();

// Helper to check if a route param is a valid MongoDB ObjectId
function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// POST /students - Add a new student
router.post('/', async (req, res) => {
  try {
    const { name, age, branch, year } = req.body;
    const student = await Student.create({ name, age, branch, year });

    return res.status(201).json({
      message: 'Student added successfully',
      data: student,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        message: 'Validation failed',
        error: error.message,
      });
    }

    return res.status(500).json({
      message: 'Failed to create student',
      error: error.message,
    });
  }
});

// GET /students - Retrieve all students
router.get('/', async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });

    return res.status(200).json({
      message: 'Students retrieved successfully',
      count: students.length,
      data: students,
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to retrieve students',
      error: error.message,
    });
  }
});

// PUT /students/:id - Update a student by ID
router.put('/:id', async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid student ID format' });
  }

  try {
    const { name, age, branch, year } = req.body;
    const updateFields = {};
    if (name !== undefined) updateFields.name = name;
    if (age !== undefined) updateFields.age = age;
    if (branch !== undefined) updateFields.branch = branch;
    if (year !== undefined) updateFields.year = year;

    if (Object.keys(updateFields).length === 0) {
      return res.status(400).json({
        message: 'Provide at least one field (name, age, branch, year) to update',
      });
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      id,
      { $set: updateFields },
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
        message: 'Validation failed',
        error: error.message,
      });
    }

    return res.status(500).json({
      message: 'Failed to update student',
      error: error.message,
    });
  }
});

// DELETE /students/:id - Delete a student by ID
router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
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
      message: 'Failed to delete student',
      error: error.message,
    });
  }
});

module.exports = router;
