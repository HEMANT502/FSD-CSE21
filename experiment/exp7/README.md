# Experiment 7: REST API Routes in Node.js

## Aim
Build REST API routes handling all four HTTP methods (`GET`, `POST`, `PUT`, `DELETE`) using Express.js and an in-memory array.

## Required Packages
- `express` (`^4.21.2`)
- **Node.js version:** Node.js 16+ recommended.

## Files
- `package.json` — Dependencies and start script.
- `server.js` — Express REST API with CRUD routes.

## Installation
```bash
cd experiment/exp7
npm install
```

## How to Run
```bash
npm start
```
Base URL: `http://localhost:3001`

## API Endpoints

| Method | Endpoint | Functionality |
|---|---|---|
| `GET` | `/items` | Retrieve all items |
| `GET` | `/items/:id` | Retrieve one item by ID |
| `POST` | `/items` | Add a new item |
| `PUT` | `/items/:id` | Update an existing item |
| `DELETE` | `/items/:id` | Remove an item |

### Sample Requests & Expected Responses

#### 1. `GET /items`
```json
{
  "message": "Items retrieved successfully",
  "count": 2,
  "data": [
    { "id": 1, "name": "Notebook", "category": "Stationery" },
    { "id": 2, "name": "Laptop", "category": "Electronics" }
  ]
}
```

#### 2. `POST /items`
**Request JSON:**
```json
{
  "name": "Keyboard",
  "category": "Electronics"
}
```
**Expected Response JSON (`201 Created`):**
```json
{
  "message": "Item added successfully",
  "data": { "id": 3, "name": "Keyboard", "category": "Electronics" }
}
```

#### 3. `PUT /items/1`
**Request JSON:**
```json
{
  "name": "Spiral Notebook",
  "category": "Stationery"
}
```
**Expected Response JSON (`200 OK`):**
```json
{
  "message": "Item updated successfully",
  "data": { "id": 1, "name": "Spiral Notebook", "category": "Stationery" }
}
```

#### 4. `DELETE /items/2`
**Expected Response JSON (`200 OK`):**
```json
{
  "message": "Item deleted successfully",
  "data": { "id": 2, "name": "Laptop", "category": "Electronics" }
}
```

## Testing with Postman / Thunder Client
1. Start the server with `npm start`.
2. Send `GET http://localhost:3001/items` to list initial records.
3. For `POST` and `PUT`, select **Body → raw → JSON** (sets `Content-Type: application/json`).
4. Send `DELETE http://localhost:3001/items/2` to remove an item.

## How It Works
- `app.use(express.json())` parses incoming JSON bodies into `req.body`.
- Data lives in a JavaScript array (`items`) — restarting the server resets the array to its initial 2 records.
- Invalid IDs return `404 Not Found`; missing required fields return `400 Bad Request`.
