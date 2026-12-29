// Experiment 7: REST API Routes in Node.js (GET, POST, PUT, DELETE)
// Uses Express.js and a simple in-memory array (no database).

const express = require('express');

const app = express();
const PORT = 3001;

// Middleware to parse JSON request bodies
app.use(express.json());

// In-memory array to store items
let items = [
  { id: 1, name: 'Notebook', category: 'Stationery' },
  { id: 2, name: 'Laptop', category: 'Electronics' },
];
let nextId = 3;

// GET: Retrieve all items
app.get('/items', (req, res) => {
  res.status(200).json({
    message: 'Items retrieved successfully',
    count: items.length,
    data: items,
  });
});

// GET: Retrieve a single item by ID
app.get('/items/:id', (req, res) => {
  const id = Number(req.params.id);
  const item = items.find((entry) => entry.id === id);

  if (!item) {
    return res.status(404).json({ message: `Item with id ${id} not found` });
  }

  return res.status(200).json({ data: item });
});

// POST: Add a new item
app.post('/items', (req, res) => {
  const { name, category } = req.body;

  if (!name || !category) {
    return res.status(400).json({
      message: 'Both "name" and "category" fields are required.',
    });
  }

  const newItem = {
    id: nextId++,
    name: String(name).trim(),
    category: String(category).trim(),
  };

  items.push(newItem);

  return res.status(201).json({
    message: 'Item added successfully',
    data: newItem,
  });
});

// PUT: Update an existing item by ID
app.put('/items/:id', (req, res) => {
  const id = Number(req.params.id);
  const item = items.find((entry) => entry.id === id);

  if (!item) {
    return res.status(404).json({ message: `Item with id ${id} not found` });
  }

  const { name, category } = req.body;
  if (!name && !category) {
    return res.status(400).json({
      message: 'Provide at least "name" or "category" to update.',
    });
  }

  if (name) item.name = String(name).trim();
  if (category) item.category = String(category).trim();

  return res.status(200).json({
    message: 'Item updated successfully',
    data: item,
  });
});

// DELETE: Remove an item by ID
app.delete('/items/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = items.findIndex((entry) => entry.id === id);

  if (index === -1) {
    return res.status(404).json({ message: `Item with id ${id} not found` });
  }

  const deletedItem = items.splice(index, 1)[0];

  return res.status(200).json({
    message: 'Item deleted successfully',
    data: deletedItem,
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`REST API Server running at http://localhost:${PORT}`);
  console.log('Available endpoints: GET/POST /items, GET/PUT/DELETE /items/:id');
});
