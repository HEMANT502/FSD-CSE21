// Experiment 5: Basic HTTP Server in Node.js
// Creates an HTTP server using the built-in 'http' module and responds with "Hello World".

const http = require('http');

const PORT = 3000;

// Create the HTTP server
const server = http.createServer((req, res) => {
  const statusCode = 200;

  // Set the HTTP status code and response header
  res.writeHead(statusCode, { 'Content-Type': 'text/plain; charset=utf-8' });

  // Log request details including status code
  console.log(`${req.method} ${req.url} -> Status Code: ${statusCode}`);

  // Send the response body and end the response
  res.end('Hello World');
});

// Start listening on the configured port
server.listen(PORT, () => {
  console.log(`HTTP Server started and running at http://localhost:${PORT}/`);
  console.log('Press Ctrl+C to stop the server.');
});
