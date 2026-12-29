# Experiment 9: MongoDB Database and CRUD Operations

## Aim
Configure MongoDB (local or Atlas), create database `studentDB` and collection `students`, and perform CRUD operations:
1. Insert 5 student records.
2. Find all students with `age > 20`.
3. Update a student's age using `$set`.
4. Delete one student record.

## Required Software
- **MongoDB Community Server** (local) **OR** a free **MongoDB Atlas** cluster.
- **MongoDB Shell (`mongosh`)**.

## Files
- `commands.js` — Executable `mongosh` script containing all four operations.

## How to Connect to MongoDB

### Option A: Local MongoDB
Make sure the MongoDB service is running, then open a terminal:
```bash
mongosh
```
*(Default URI: `mongodb://127.0.0.1:27017`)*

### Option B: MongoDB Atlas (Cloud)
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow your IP address under **Network Access**.
3. Copy your connection string and connect using `mongosh`:
```bash
mongosh "mongodb+srv://<username>:<password>@<cluster-url>/studentDB"
```

## How to Run the Commands

### Method 1: Run the script file directly
```bash
cd experiment/exp9
mongosh < commands.js
```
*(Or with Atlas: `mongosh "mongodb+srv://<username>:<password>@<cluster-url>/studentDB" < commands.js`)*

### Method 2: Run interactively inside `mongosh`
```javascript
use studentDB

// 1. Insert 5 students
db.students.insertMany([
  { name: "Aarav Sharma", age: 21, branch: "CSE", year: 3 },
  { name: "Priya Verma", age: 19, branch: "IT", year: 1 },
  { name: "Rohan Gupta", age: 22, branch: "ECE", year: 4 },
  { name: "Sneha Patel", age: 20, branch: "CSE", year: 2 },
  { name: "Kabir Mehta", age: 23, branch: "ME", year: 4 }
]);

// 2. Find students whose age is greater than 20
db.students.find({ age: { $gt: 20 } });

// 3. Update one student's age using $set
db.students.updateOne({ name: "Sneha Patel" }, { $set: { age: 21 } });

// 4. Delete one student record
db.students.deleteOne({ name: "Priya Verma" });
```

## Expected Output
- `insertMany()` inserts 5 documents and prints `{ acknowledged: true, insertedIds: { ... } }`.
- `find({ age: { $gt: 20 } })` initially returns 3 students: **Aarav Sharma (21)**, **Rohan Gupta (22)**, and **Kabir Mehta (23)**.
- `updateOne()` updates **Sneha Patel**'s age from `20` to `21`.
- `deleteOne()` deletes **Priya Verma**, leaving **4 documents** in `studentDB.students`.

## How It Works
- `use studentDB` switches to (or lazily creates) the `studentDB` database.
- `$gt` is the MongoDB comparison operator meaning *greater than*.
- `$set` updates only the specified field (`age`) without overwriting the rest of the document.
- `deleteOne()` removes the first document matching the filter condition.
