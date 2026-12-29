// Experiment 8: Express.js Server Serving HTML Files using the 'fs' module

const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3002;

// Helper function to read and send an HTML file from public/
function serveHtmlFile(res, fileName) {
  const filePath = path.join(__dirname, 'public', fileName);

  fs.readFile(filePath, 'utf8', (err, htmlContent) => {
    if (err) {
      console.error(`Error reading ${fileName}:`, err.message);
      return res
        .status(500)
        .type('text/plain')
        .send(`Error 500: Could not load page "${fileName}".`);
    }

    return res.status(200).type('text/html').send(htmlContent);
  });
}

// Routes serving separate HTML files
app.get('/', (req, res) => {
  serveHtmlFile(res, 'index.html');
});

app.get('/about', (req, res) => {
  serveHtmlFile(res, 'about.html');
});

app.get('/contact', (req, res) => {
  serveHtmlFile(res, 'contact.html');
});

// Fallback for unknown routes
app.use((req, res) => {
  res
    .status(404)
    .type('text/html')
    .send('<h1>404 - Page Not Found</h1><p><a href="/">Go back Home</a></p>');
});

// Start the server
app.listen(PORT, () => {
  console.log(`HTML Server running at http://localhost:${PORT}`);
  console.log('Routes: /, /about, /contact');
});
