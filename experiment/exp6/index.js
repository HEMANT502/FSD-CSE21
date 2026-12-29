// Experiment 6: Basic GraphQL API using Express, express-graphql, and graphql

const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const { buildSchema } = require('graphql');

const app = express();
const PORT = 4000;

// Sample data returned by GraphQL queries
const students = [
  { id: 1, name: 'Aarav Sharma', branch: 'CSE', year: 2 },
  { id: 2, name: 'Priya Verma', branch: 'IT', year: 3 },
  { id: 3, name: 'Rohan Gupta', branch: 'ECE', year: 1 },
];

// 1. Define GraphQL Schema
const schema = buildSchema(`
  type Student {
    id: Int
    name: String
    branch: String
    year: Int
  }

  type Query {
    hello: String
    students: [Student]
    student(id: Int!): Student
  }
`);

// 2. Define Resolver functions matching the schema queries
const rootValue = {
  hello: () => 'Hello World from GraphQL!',
  students: () => students,
  student: ({ id }) => students.find((item) => item.id === id) || null,
};

// 3. Mount the GraphQL middleware (with interactive GraphiQL UI enabled)
app.use(
  '/graphql',
  graphqlHTTP({
    schema,
    rootValue,
    graphiql: true,
  })
);

// 4. Start the server
app.listen(PORT, () => {
  console.log(`GraphQL Server running at http://localhost:${PORT}/graphql`);
  console.log('Open the URL above in a browser to use the GraphiQL playground.');
});
