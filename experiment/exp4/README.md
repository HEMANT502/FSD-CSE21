# Experiment 4: File CRUD Operations

## Aim
Perform Create, Read, Update (append), and Delete operations on a file using the Node.js built-in `fs` module.

## Required Packages
- None (uses Node.js built-in `fs` and `path` modules).
- **Node.js version:** Node.js 16+ recommended.

## Files
- `index.js` — Executes all four file CRUD operations in sequence.

## Installation
No external packages need to be installed.

## How to Run
```bash
cd experiment/exp4
node index.js
```

## Expected Output
```text
[CREATE] File created successfully at: <path>/experiment/exp4/sample.txt

[READ] Initial file content:
Line 1: Hello, this file was created using Node.js fs module.

[UPDATE] Content appended successfully.

[READ AFTER UPDATE] Updated file content:
Line 1: Hello, this file was created using Node.js fs module.
Line 2: This line was appended to update the file.

[DELETE] File deleted successfully.
```

## How It Works
1. **`fs.writeFileSync()`** creates `sample.txt` and writes the initial text.
2. **`fs.readFileSync()`** reads the file back as UTF-8 text.
3. **`fs.appendFileSync()`** appends a new line to update the file without overwriting existing content.
4. **`fs.unlinkSync()`** deletes `sample.txt`, leaving the folder clean.
5. A `try/catch` block handles any file system error cleanly.
