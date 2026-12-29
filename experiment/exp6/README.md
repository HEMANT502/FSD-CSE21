# Experiment 6: Basic GraphQL API

## Aim
Set up a basic GraphQL API using `express`, `express-graphql`, and `graphql`, define a schema with sample queries, start the server, and execute queries.

## Required Packages
- `express` (`^4.21.2`)
- `express-graphql` (`^0.12.0`)
- `graphql` (`^16.9.0` — pinned to v16 for peer compatibility with `express-graphql@0.12.0`)
- **Node.js version:** Node.js 16+ recommended.

## Files
- `package.json` — Dependencies and start script.
- `index.js` — GraphQL schema, resolvers, and Express server.

## Installation
```bash
cd experiment/exp6
npm install
```

## How to Run
```bash
npm start
```
Server URL: `http://localhost:4000/graphql`

## API Endpoint
- **URL:** `http://localhost:4000/graphql`
- **Method:** `POST` (or open in a browser to use the **GraphiQL** interactive editor)

### Sample Query 1 (`hello`)
```graphql
{
  hello
}
```
**Expected Response JSON:**
```json
{
  "data": {
    "hello": "Hello World from GraphQL!"
  }
}
```

### Sample Query 2 (`students` and `student(id: 2)`)
```graphql
{
  students {
    id
    name
    branch
    year
  }
  student(id: 2) {
    name
    branch
  }
}
```
**Expected Response JSON:**
```json
{
  "data": {
    "students": [
      { "id": 1, "name": "Aarav Sharma", "branch": "CSE", "year": 2 },
      { "id": 2, "name": "Priya Verma", "branch": "IT", "year": 3 },
      { "id": 3, "name": "Rohan Gupta", "branch": "ECE", "year": 1 }
    ],
    "student": {
      "name": "Priya Verma",
      "branch": "IT"
    }
  }
}
```

### Test with Postman / Thunder Client
1. Set method to **POST** and URL to `http://localhost:4000/graphql`.
2. Select **Body → raw → JSON** (or the **GraphQL** tab if available).
3. Send:
```json
{
  "query": "{ hello students { id name branch year } }"
}
```

### Test with `curl`
```bash
curl -X POST http://localhost:4000/graphql \
  -H "Content-Type: application/json" \
  -d '{"query":"{ hello }"}'
```

## How It Works
1. `buildSchema()` defines a `Student` type and three queries: `hello`, `students`, and `student(id: Int!)`.
2. `rootValue` maps each query name to a resolver function returning sample data.
3. `graphqlHTTP()` mounts the GraphQL endpoint at `/graphql` with `graphiql: true` for browser testing.
