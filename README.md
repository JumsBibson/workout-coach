# Workout Coach

An installable, offline training log. It picks today's session, shows target weights and reps, runs the rest timer, and works out next time's targets from what you log.

No server, account, tracking or dependencies. Your log is kept in the browser on your phone and is never uploaded.

**Do not commit your data file or backups here.** `.gitignore` blocks `*-data.json` and `workout-coach-*.json`.

## Install on Android

1. Open the GitHub Pages address in Chrome.
2. Menu, then **Add to home screen**, then **Install**.
3. Open the app. Enter your info and lifts, or choose **Load data file**.

## Change the program

Edit `program.js`, then bump `VERSION` in `sw.js`. Installed copies show "An update is ready". Keep exercise ids the same or their history will not match.

## Files

| File | Purpose |
|---|---|
| `program.js` | Exercises, sets, rep ranges, weekly schedule, rest times |
| `coach.js` | Progression, lighter weeks, weight advice, export |
| `app.js`, `style.css` | Interface |
| `meals.js` | Ingredients, recipes, day targets, portion sizes, shopping list |
| `sprites.js` | Pixel figure: poses for each exercise, look options |
| `sw.js` | Offline cache and updates |

Run the logic tests with `npm test`.

Fonts: Press Start 2P and VT323, both under the SIL Open Font License (see `fonts/`).
