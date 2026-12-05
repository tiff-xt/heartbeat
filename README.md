# Heartbeat ♥

**Live:** [heartbeatfit.vercel.app](https://heartbeatfit.vercel.app) · [Try the demo](https://heartbeatfit.vercel.app/app?demo)

A cute, phone-first workout tracker. Paste a plan from ChatGPT, tap through
your sets with hearts instead of checkboxes, and get a little celebration when
you finish.

Built as a personal app with Next.js, React and TypeScript. It's local-first
(no backend), installable as a PWA, and the animations are hand-built in CSS.

## Screenshots

<p align="center">
  <img src="docs/screenshots/today.png" width="180" alt="Today: this week's workouts with hearts for completed days">
  <img src="docs/screenshots/workout.png" width="180" alt="Workout: tap-to-complete sets with a heart riding the progress bar">
  <img src="docs/screenshots/guide.png" width="180" alt="How-to guide with start and finish photos and steps">
  <img src="docs/screenshots/celebration.png" width="180" alt="Celebration screen after finishing a workout">
  <img src="docs/screenshots/history.png" width="180" alt="History of completed workouts">
  <img src="docs/screenshots/import.png" width="180" alt="Importing a plan from ChatGPT">
</p>

<p align="center">
  <img src="docs/screenshots/homepage.png" width="760" alt="Homepage with an animated phone demo">
</p>

## Features

- **Import from ChatGPT:** copy one prompt into ChatGPT, paste the reply, preview, save. A forgiving parser also reads plain markdown lists, headings and tables.
- **Tap-to-complete workouts:** per-set heart toggles, a progress bar with a heart riding along, and notes.
- **How-to guides:** every exercise has a "How to" button with start and finish photos, target muscles and step-by-step form. Plan names are matched to an 870-exercise library (aliases cover gym shorthand like RDL, OHP and DB), and you can re-link or hide a guide. Steps ChatGPT includes in the plan show too.
- **Celebration screen:** floating hearts, stats for the day and a row of hearts for the week.
- **Multiple plans:** multi-week plans with a focus each; switch between them as goals change.
- **History:** every finished workout with sets done, duration and notes.
- **Profile:** basic stats, a weight log and one-tap "copy my stats" for ChatGPT.
- **Backup and restore:** download everything as JSON and restore it on another device.

## Routes

- `/`: homepage describing the project
- `/app`: the app itself (the home-screen shortcut opens here)
- `/app?demo`: loads a sample four-week plan if no plans are saved yet

## Run locally

    npm install
    npm run dev

## Deploy

Import the repo at vercel.com/new. No environment variables are needed.
On your phone, open `/app` and use Share → Add to Home Screen.

## Personalize the homepage

Add your GitHub, portfolio and LinkedIn links in `lib/site.ts`. Empty values are hidden.

## Project layout

- `app/page.tsx`, `app/landing.css`: homepage
- `app/app/page.tsx`: the app shell and tab bar
- `components/`: Today, Workout, Celebration, Plans, History, Import, Me
- `lib/importer.ts`: plan parser and the ChatGPT prompt
- `lib/store.ts`: localStorage persistence
- `lib/exercises.ts`: exercise-guide matching and search
- `public/exercises.json`: trimmed exercise library (rebuild with `scripts/build-exercise-library.py`)
- `docs/IDEAS.md`: parked ideas (AI features, product notes)

## Credits

Exercise guides and photos come from [free-exercise-db](https://github.com/yuhonas/free-exercise-db),
a public-domain (Unlicense) dataset. Photos load from its GitHub repository.
