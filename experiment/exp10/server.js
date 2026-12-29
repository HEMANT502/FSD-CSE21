// Experiment 10: REST API using Express.js, MongoDB, and Mongoose

require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const studentRoutes = require('./routes/studentRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Parse incoming JSON request bodies
app.use(express.json());

// Basic health check route
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Student REST API is running',
    endpoints: [
      'POST /students',
      'GET /students',
      'PUT /students/:id',
      'DELETE /students/:id',
    ],
  });
});

// Mount student CRUD routes
app.use('/students', studentRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Connect to MongoDB first, then start listening
async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
