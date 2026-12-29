# Experiment 5: Basic HTTP Server

## Aim
Create a basic HTTP server using Node.js `http.createServer()` that responds with `"Hello World"`, appropriate headers, and HTTP status code `200`.

## Required Packages
- None (uses Node.js built-in `http` module).
- **Node.js version:** Node.js 16+ recommended.

## Files
- `index.js` — Basic HTTP server implementation.

## Installation
No external packages need to be installed.

## How to Run
```bash
cd experiment/exp5
node index.js
```

Open `http://localhost:3000/` in a browser, or test with `curl`:
```bash
curl -i http://localhost:3000/
```

## Expected Output
**Terminal:**
```text
HTTP Server started and running at http://localhost:3000/
Press Ctrl+C to stop the server.
GET / -> Status Code: 200
```

**Browser / `curl` response:**
```text
HTTP/1.1 200 OK
Content-Type: text/plain; charset=utf-8

Hello World
```

## How It Works
1. Imports Node.js built-in `http` module.
2. Uses `http.createServer()` with a callback receiving request (`req`) and response (`res`) objects.
3. Calls `res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' })` to set status code and headers.
4. Logs each request method, URL, and status code in the terminal.
5. Sends `"Hello World"` via `res.end()`.
6. Starts the server on port `3000` using `server.listen()`.
