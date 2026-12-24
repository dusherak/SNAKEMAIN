# Snake Rush (web)

A browser remake of the Java snake game in `src/`. It is one file, `index.html`, with no install and no network calls (apart from Google Fonts), so it runs on school Chromebooks. Open it in any browser.

## Modes
- **Rift**: two worlds share one board, the Overworld and the Shadow world. Press Shift or E, or tap the board, to jump the snake's head into the other world. The body stays where it was laid, so you can cross over your own tail. Each jump costs rift energy, and fruit recharges it. Shadow fruit scores double.
- **Classic**, **Maze** (new walls every level), **Zen** (edges wrap, slow).
- **Brain**: eat the right answer. Teachers pick the topic: climb, adding, taking away, times tables (one table from 2 to 12, or all), dividing, or everything.
- **2 Players** on one keyboard (WASD vs arrows), and a **Daily challenge** with the same board for everyone each day.

## Progress
XP and levels unlock 9 skins. There are 3 daily missions and a streak bonus for playing on consecutive days, plus a top 5 per mode with initials (common rude ones are blocked). Everything is saved in the browser's localStorage on that computer only.

## Tests
Browser smoke tests use Playwright:

```bash
npm i -D playwright && npx playwright install chromium
node web/tests/smoke2.mjs   # Rift, Brain, XP/missions, all modes, phone layout
node web/tests/teacher.mjs  # Brain topic picker, initials filter
```
