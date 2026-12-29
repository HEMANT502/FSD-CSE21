// Experiment 3: Visualize the Node.js Event Loop
// Shows the execution order of synchronous code, process.nextTick(),
// setTimeout(..., 0), and setImmediate().

const fs = require('fs');

console.log('1. [Sync] Script started');

// Scheduled in the Timers phase
setTimeout(() => {
  console.log('4. [setTimeout] Executed in Timers phase (0ms delay)');
}, 0);

// Scheduled in the Check phase
setImmediate(() => {
  console.log('5. [setImmediate] Executed in Check phase');
});

// Executed immediately after the current synchronous operation, before any event loop phase
process.nextTick(() => {
  console.log('3. [process.nextTick] Executed before entering Event Loop phases');
});

// Inside an I/O callback, setImmediate() ALWAYS executes before setTimeout(0)
fs.readFile(__filename, () => {
  console.log('\n--- Inside fs.readFile I/O callback ---');

  setTimeout(() => {
    console.log('C. [I/O -> setTimeout] Executed after Check phase');
  }, 0);

  setImmediate(() => {
    console.log('B. [I/O -> setImmediate] Always executes BEFORE setTimeout(0) inside I/O');
  });

  process.nextTick(() => {
    console.log('A. [I/O -> process.nextTick] Executes first right after I/O callback');
  });
});

console.log('2. [Sync] Script ended (Event Loop begins next)');
