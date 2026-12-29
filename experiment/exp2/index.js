// Experiment 2: DOM-like Event Handling in Node.js
// Simulates browser DOM events (like click, hover, submit) using the built-in 'events' module.

const EventEmitter = require('events');

// Create an emitter object to represent a UI element (e.g., a button/form)
const uiElement = new EventEmitter();

// Register multiple listeners for the 'click' event
uiElement.on('click', (buttonName) => {
  console.log(`[click] Button "${buttonName}" was clicked.`);
});

uiElement.on('click', () => {
  console.log('[click] Analytics logged for this button click.');
});

// Register a listener for the 'hover' event
uiElement.on('hover', (elementName) => {
  console.log(`[hover] Mouse hovered over "${elementName}".`);
});

// Register a listener for the 'input' event
uiElement.on('input', (fieldName, value) => {
  console.log(`[input] Field "${fieldName}" changed to: "${value}"`);
});

// Register a one-time listener for the 'submit' event
uiElement.once('submit', (formName) => {
  console.log(`[submit] Form "${formName}" submitted (handled once).`);
});

// Simulate DOM events happening in sequence
console.log('--- Simulating DOM-like events ---');
uiElement.emit('hover', 'Login Button');
uiElement.emit('input', 'username', 'hemant');
uiElement.emit('click', 'Login Button');
uiElement.emit('submit', 'Login Form');

// Emitting 'submit' a second time will NOT trigger the once() listener
uiElement.emit('submit', 'Login Form');
console.log('--- Simulation complete ---');
