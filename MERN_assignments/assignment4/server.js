// Assignment 4 (Backend): FSD Notes Portal - PDF Download Server
// Safely serves PDF files from ./files using res.download() with path traversal protection.

const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;
const FILES_DIR = path.resolve(__dirname, 'files');

// Basic route to verify backend status
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'FSD Notes Portal backend is running',
    downloadEndpoint: 'GET /files/:file',
  });
});

// Download a PDF file safely from the files/ folder
app.get('/files/:file', (req, res) => {
  const requestedFile = req.params.file;

  // Reject empty names, null bytes, or path separators to block traversal attempts
  if (
    !requestedFile ||
    requestedFile.includes('\0') ||
    requestedFile.includes('/') ||
    requestedFile.includes('\\') ||
    requestedFile.includes('..')
  ) {
    return res.status(400).json({ message: 'Invalid file name.' });
  }

  // Extract only the base filename and restrict downloads to .pdf files
  const safeFileName = path.basename(requestedFile);
  if (path.extname(safeFileName).toLowerCase() !== '.pdf') {
    return res.status(400).json({ message: 'Only PDF files can be downloaded.' });
  }

  // Resolve full path and confirm it remains strictly inside FILES_DIR
  const resolvedPath = path.resolve(FILES_DIR, safeFileName);
  if (!resolvedPath.startsWith(FILES_DIR + path.sep)) {
    return res.status(403).json({ message: 'Access denied.' });
  }

  // Check if file exists before calling res.download()
  fs.access(resolvedPath, fs.constants.R_OK, (accessError) => {
    if (accessError) {
      return res.status(404).json({
        message: `File "${safeFileName}" not found.`,
      });
    }

    return res.download(resolvedPath, safeFileName, (downloadError) => {
      if (downloadError && !res.headersSent) {
        console.error('Error downloading file:', downloadError.message);
        res.status(500).json({ message: 'Failed to download file.' });
      }
    });
  });
});

// Start the backend server
app.listen(PORT, () => {
  console.log(`Notes Portal backend running at http://localhost:${PORT}`);
  console.log(`Serving PDF notes from: ${FILES_DIR}`);
});
