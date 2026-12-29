// Assignment 3: Basic GraphQL API using Express, graphql, and express-graphql
// Includes queries (hello, students, student) and the addStudent mutation.

const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const { buildSchema } = require('graphql');

const app = express();
const PORT = 4000;

// In-memory sample student array
const students = [
  { id: '1', name: 'Aarav', course: 'CSE' },
  { id: '2', name: 'Diya', course: 'IT' },
];
let nextId = 3;

// Define GraphQL schema with Student type, Query type, and Mutation type
const schema = buildSchema(`
  type Student {
    id: ID!
    name: String!
    course: String!
  }

  type Query {
    hello: String
    students: [Student]
    student(id: ID!): Student
  }

  type Mutation {
    addStudent(name: String!, course: String!): Student
  }
`);

// Define resolver functions for queries and mutations
const rootValue = {
  // Query resolvers
  hello: () => 'Hello World from GraphQL API!',

  students: () => students,

  student: ({ id }) => students.find((item) => item.id === String(id)) || null,

  // Mutation resolver: generates a unique ID, adds the student, and returns it
  addStudent: ({ name, course }) => {
    const newStudent = {
      id: String(nextId++),
      name: String(name).trim(),
      course: String(course).trim(),
    };
    students.push(newStudent);
    return newStudent;
  },
};

// Mount GraphQL endpoint with GraphiQL interactive interface enabled
app.use(
  '/graphql',
  graphqlHTTP({
    schema,
    rootValue,
    graphiql: true,
  })
);

// Start the server
app.listen(PORT, () => {
  console.log(`GraphQL server running at http://localhost:${PORT}/graphql`);
  console.log('Open the URL in your browser to use GraphiQL.');
});
