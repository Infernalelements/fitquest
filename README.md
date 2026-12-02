# ⚔️ FitQuest

A gamified weight-lifting checklist built to keep people with ADHD interested and on schedule.
Check off gym tasks, earn XP, raise stats, and get an MMO-style **LEVEL UP!** screen.

## Run it

- **Easiest:** double-click `index.html`. It works in any modern browser with no install and no internet.
- **Local server** (optional, for dev tools that can't open files directly):
  ```powershell
  powershell -ExecutionPolicy Bypass -File tools\serve.ps1
  ```
  Then open http://localhost:8080/

Progress is saved in the browser's `localStorage`. It is per browser and per device.

## Put it on your phone

FitQuest is an installable web app (PWA): it gets a home-screen icon, opens full-screen,
and works offline at the gym. Installing needs an `https://` address, so host the folder first:

1. **Netlify Drop (fastest):** open https://app.netlify.com/drop on your computer and drag this
   whole project folder onto the page. Open the link it gives you on your phone.
   To update, drag the folder in again (a free account keeps the site permanently).
2. **GitHub Pages (best long-term):** push the project to a GitHub repo, then
   *Settings → Pages → Deploy from branch → main / root*. Every push updates the site.

Then on the phone:
- **iPhone (Safari):** Share button → **Add to Home Screen**.
- **Android (Chrome):** ⋮ menu → **Install app** (or **Add to Home screen**).

Notes:
- Each device keeps its own save; the phone and PC don't share progress.
- While online the app always loads your latest files; offline it uses the cached copy.
  If an installed copy ever looks out of date, close and reopen it once.
- Anyone with the link can open the site, so share it only when you're ready.

## Your own art, sounds and look

See [assets/README.md](assets/README.md). In short:
- Any `icon` in `js/config.js` / `js/data/exercises.js` can be an emoji **or** an image path.
- Add `image: 'assets/images/exercises/leg_press.gif'` to an exercise to show it in **Form tips**.
- Colours and fonts are CSS variables at the top of `css/styles.css`.
- Home-screen icons live in `assets/icons/` (regenerate the placeholder with `tools\make-icons.ps1`).

## How it works

| Feature | Why it helps (ADHD) |
|---|---|
| Daily checklist ("quest") with warm-up → 3–5 exercises → cool-down | Clear, small, finishable steps |
| Instant `+XP` pop, sound, progress bars | Immediate reward for each step |
| Level-up overlay, titles, per-muscle stats | Big, visible milestones |
| Rotating challenge styles (Classic, Descending Weight, Pyramid, Slow-Mo, Heavy Six) | Novelty without unsafe programming |
| 🎲 Swap (2 per quest) | Choice, but limited so you don't get stuck deciding |
| Low-Battery Quest (3 exercises, fewer sets) | Showing up beats skipping |
| Streak that allows rest days (gaps of up to 3 days) | Rewards consistency without punishing recovery |

**Safety:** a safety notice appears on first launch. Every exercise has form tips and a caution note. "Heavy" always means *clean form with 1–2 reps left in reserve*, never a true max. Beginners never get the Heavy Six scheme or difficulty-3 exercises.

## Project structure

```
index.html              page skeleton + script load order
css/styles.css          theme (colours in :root variables at the top)
js/config.js            ALL tuning numbers: XP, level curve, stats, titles, streak rules
js/data/exercises.js    exercise library, challenge schemes, workout types, safety rules
js/core/utils.js        generic helpers (dates, random, DOM builder, emoji-or-image icons)
js/core/storage.js      save/load + state shape + migrations
js/core/progression.js  XP → levels, stats, titles, streaks (pure math)
js/core/questGenerator.js  builds the checklist from the data
js/core/game.js         player actions (check item, swap, new quest, settings): the rules layer
js/ui/sound.js          synthesized sound effects (no audio files)
js/ui/celebrate.js      floating XP, toasts, level-up overlay
js/ui/render.js         draws the screen from state
js/app.js               wires clicks → game actions → save → render → celebrate
manifest.webmanifest    app name, colours and icons for "Add to Home Screen"
service-worker.js       offline support (network first, cached copy when offline)
assets/                 your images, icons, sounds, fonts (see assets/README.md)
tools/serve.ps1         optional local web server
tools/make-icons.ps1    draws the placeholder home-screen icons
```

Data flow: **click → `app.js` handler → `FQ.Game` changes state → `FQ.Storage.save` → `FQ.UI.renderAll` → `FQ.Celebrate`**.
`core/` never touches the page, so the rules can be reused in a future mobile app or server.

## Common extensions

- **Add an exercise:** copy an entry in `js/data/exercises.js` and give it a unique `id`.
- **Add a challenge style:** add to `SCHEMES` (placeholders: `{exercise}`, `{sets}`, `{side}`).
- **Add a workout type (e.g. Push/Pull/Legs):** add to `WORKOUT_TYPES` with a list of category `slots`.
- **Rebalance leveling:** edit `xpToNextLevel` / `XP` in `js/config.js`. Old saves update automatically because levels are calculated from total XP.
- **Change the save format:** bump `SAVE_VERSION` and add a step in `migrate()` in `storage.js`.
- **Debug:** in the browser console, `FQ.App.getState()` shows the live state.

*FitQuest offers general fitness suggestions, not medical advice.*
