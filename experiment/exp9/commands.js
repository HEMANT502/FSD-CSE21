// Experiment 9: MongoDB Database and CRUD Operations
// Run these commands in MongoDB Shell (mongosh) OR execute directly with:
//   mongosh < commands.js

// 1. Switch to (or create) the database named 'studentDB'
use('studentDB');

// 2. Insert 5 student records into the 'students' collection
db.students.insertMany([
  { name: 'Aarav Sharma', age: 21, branch: 'CSE', year: 3 },
  { name: 'Priya Verma', age: 19, branch: 'IT', year: 1 },
  { name: 'Rohan Gupta', age: 22, branch: 'ECE', year: 4 },
  { name: 'Sneha Patel', age: 20, branch: 'CSE', year: 2 },
  { name: 'Kabir Mehta', age: 23, branch: 'ME', year: 4 },
]);

print('\n--- All students after insertMany ---');
printjson(db.students.find().toArray());

// 3. Find all students whose age is greater than 20
print('\n--- Students with age > 20 ---');
printjson(db.students.find({ age: { $gt: 20 } }).toArray());

// 4. Update one student's age using the $set operator
db.students.updateOne(
  { name: 'Sneha Patel' },
  { $set: { age: 21 } }
);

print('\n--- Sneha Patel after $set age update ---');
printjson(db.students.findOne({ name: 'Sneha Patel' }));

// 5. Delete one student record
db.students.deleteOne({ name: 'Priya Verma' });

print('\n--- Remaining students after deleting Priya Verma ---');
printjson(db.students.find().toArray());
