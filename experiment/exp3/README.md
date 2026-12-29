# Experiment 3: Visualize the Node.js Event Loop

## Aim
Demonstrate and explain the execution order of synchronous code, `process.nextTick()`, `setTimeout()`, and `setImmediate()` in the Node.js Event Loop.

## Required Packages
- None (uses Node.js built-in `fs` module for the I/O phase demo).
- **Node.js version:** Node.js 16+ recommended.

## Files
- `index.js` — Demonstrates top-level and inside-I/O execution order.

## Installation
No external packages need to be installed.

## How to Run
```bash
cd experiment/exp3
node index.js
```

## Expected Output
```text
1. [Sync] Script started
2. [Sync] Script ended (Event Loop begins next)
3. [process.nextTick] Executed before entering Event Loop phases
4. [setTimeout] Executed in Timers phase (0ms delay)
5. [setImmediate] Executed in Check phase

--- Inside fs.readFile I/O callback ---
A. [I/O -> process.nextTick] Executes first right after I/O callback
B. [I/O -> setImmediate] Always executes BEFORE setTimeout(0) inside I/O
C. [I/O -> setTimeout] Executed after Check phase
```
*(Note: At the top level, `setTimeout(0)` and `setImmediate()` order can occasionally swap depending on system timer performance. Inside an I/O callback like `fs.readFile`, `setImmediate()` always runs before `setTimeout(0)`.)*

## How It Works
1. **Synchronous code** runs first on the call stack.
2. **`process.nextTick()`** runs in the microtask queue right after the current operation finishes, before the Event Loop moves to the next phase.
3. **`setTimeout(..., 0)`** runs in the **Timers** phase.
4. **`setImmediate()`** runs in the **Check** phase, immediately after the **Poll (I/O)** phase.
