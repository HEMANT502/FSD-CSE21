// Experiment 1: Custom EventEmitter in Node.js
// Demonstrates creating a custom EventEmitter class that handles 'greet' and 'exit' events.

const EventEmitter = require('events');

// Create a custom class that inherits from Node.js EventEmitter
class CustomEmitter extends EventEmitter {}

// Create an instance of the custom emitter
const myEmitter = new CustomEmitter();

// Register a listener for the 'greet' event
myEmitter.on('greet', (name) => {
  console.log(`Hello, ${name}! Welcome to Node.js EventEmitter.`);
});

// Register a listener for the 'exit' event
myEmitter.on('exit', (reason) => {
  console.log(`Exiting program. Reason: ${reason}`);
});

// Trigger the 'greet' event with data
console.log('Triggering "greet" event...');
myEmitter.emit('greet', 'Hemant');

// Trigger the 'exit' event with data
console.log('Triggering "exit" event...');
myEmitter.emit('exit', 'All tasks completed.');
