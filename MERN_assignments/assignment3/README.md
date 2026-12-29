# Assignment 3 – Basic GraphQL API using Express

## Aim
Create a GraphQL API using Express.js, `graphql`, and `express-graphql` with queries (`hello`, `students`, `student`) and a mutation (`addStudent`), with GraphiQL enabled.

## Required Packages
- `express@4`
- `graphql@15`
- `express-graphql@0.12`

## Installation
```bash
cd MERN_assignments/assignment3
npm install
```
*(Or explicitly: `npm install express@4 graphql@15 express-graphql@0.12`)*

## How to Run
```bash
npm start
```
Open **`http://localhost:4000/graphql`** in your browser to use GraphiQL.

## Endpoint
- **URL:** `http://localhost:4000/graphql`
- **Method:** `POST` (or interactive GET in browser via GraphiQL)

## Queries to Test

### 1. Hello Query
```graphql
{ hello }
```
**Expected Response:**
```json
{
  "data": {
    "hello": "Hello World from GraphQL API!"
  }
}
```

### 2. Get All Students
```graphql
{ students { id name course } }
```
**Expected Response:**
```json
{
  "data": {
    "students": [
      { "id": "1", "name": "Aarav", "course": "CSE" },
      { "id": "2", "name": "Diya", "course": "IT" }
    ]
  }
}
```

### 3. Get One Student by ID
```graphql
{ student(id: "1") { name course } }
```
**Expected Response:**
```json
{
  "data": {
    "student": {
      "name": "Aarav",
      "course": "CSE"
    }
  }
}
```

## Task Extension – GraphQL Mutation (`addStudent`)

Paste this into GraphiQL (or send as a JSON `query` via POST in Postman/Thunder Client):
```graphql
mutation {
  addStudent(name: "Rohan", course: "ECE") {
    id
    name
    course
  }
}
```
**Expected Response:**
```json
{
  "data": {
    "addStudent": {
      "id": "3",
      "name": "Rohan",
      "course": "ECE"
    }
  }
}
```
After running the mutation, run `{ students { id name course } }` again to confirm **Rohan** appears in the in-memory array.

## Testing with Postman / Thunder Client
1. Set method to **POST** and URL to `http://localhost:4000/graphql`.
2. Choose **Body → raw → JSON** and send:
```json
{
  "query": "mutation { addStudent(name: \"Rohan\", course: \"ECE\") { id name course } }"
}
```

## How It Works
- `buildSchema()` defines the `Student` object type, read operations (`Query`), and write operation (`Mutation`).
- `rootValue` provides the JavaScript resolver functions for each field.
- `addStudent` generates a sequential unique string ID, pushes the new student into `students`, and returns it.
- Restarting the server resets the in-memory array to the original 2 records.
