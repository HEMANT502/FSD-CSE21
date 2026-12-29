# Experiment 2: DOM-like Event Handling in Node.js

## Aim
Simulate DOM-like event handling (`hover`, `input`, `click`, `submit`) in Node.js using the built-in `events` module.

## Required Packages
- None (uses Node.js built-in `events` module).
- **Node.js version:** Node.js 16+ recommended.

## Files
- `index.js` — Simulates registering, emitting, and handling multiple UI-like events.

## Installation
No external packages need to be installed.

## How to Run
```bash
cd experiment/exp2
node index.js
```

## Expected Output
```text
--- Simulating DOM-like events ---
[hover] Mouse hovered over "Login Button".
[input] Field "username" changed to: "hemant"
[click] Button "Login Button" was clicked.
[click] Analytics logged for this button click.
[submit] Form "Login Form" submitted (handled once).
--- Simulation complete ---
```

## How It Works
1. Creates an `EventEmitter` instance `uiElement` representing a UI component.
2. Attaches two listeners to `'click'` to show multiple handlers can react to a single event (similar to `addEventListener`).
3. Attaches listeners for `'hover'` and `'input'` passing event data as arguments.
4. Uses `.once()` for `'submit'` so the handler executes only on the first emission.
5. Calls `.emit()` to simulate user actions firing each event.
