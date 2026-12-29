# Experiment 1: Custom EventEmitter

## Aim
Create a custom `EventEmitter` in Node.js that registers listeners and triggers two events: `greet` and `exit`.

## Required Packages
- None (uses Node.js built-in `events` module).
- **Node.js version:** Node.js 16+ recommended.

## Files
- `index.js` — Custom EventEmitter implementation.

## Installation
No external packages need to be installed.

## How to Run
```bash
cd experiment/exp1
node index.js
```

## Expected Output
```text
Triggering "greet" event...
Hello, Hemant! Welcome to Node.js EventEmitter.
Triggering "exit" event...
Exiting program. Reason: All tasks completed.
```

## How It Works
1. Imports the built-in `events` module and defines `CustomEmitter` extending `EventEmitter`.
2. Creates an instance `myEmitter`.
3. Registers listener callbacks for `'greet'` and `'exit'` using `.on()`.
4. Fires both events using `.emit()` and passes arguments directly to the listeners.
