// Experiment 4: File CRUD Operations using Node.js 'fs' module
// Demonstrates Create, Read, Update (append), and Delete operations on a text file.

const fs = require('fs');
const path = require('path');

// Keep the demo file inside this experiment folder
const filePath = path.join(__dirname, 'sample.txt');

try {
  // 1. CREATE: Write initial content to a new file
  fs.writeFileSync(filePath, 'Line 1: Hello, this file was created using Node.js fs module.\n', 'utf8');
  console.log('[CREATE] File created successfully at:', filePath);

  // 2. READ: Read and display the file content
  const initialContent = fs.readFileSync(filePath, 'utf8');
  console.log('\n[READ] Initial file content:');
  console.log(initialContent.trim());

  // 3. UPDATE: Append additional content to the existing file
  fs.appendFileSync(filePath, 'Line 2: This line was appended to update the file.\n', 'utf8');
  console.log('\n[UPDATE] Content appended successfully.');

  // Read again to confirm the update
  const updatedContent = fs.readFileSync(filePath, 'utf8');
  console.log('\n[READ AFTER UPDATE] Updated file content:');
  console.log(updatedContent.trim());

  // 4. DELETE: Remove the file
  fs.unlinkSync(filePath);
  console.log('\n[DELETE] File deleted successfully.');
} catch (error) {
  console.error('File operation failed:', error.message);
}
