# Heartbeat

Personal workout checklist: import a plan, tap sets off, keep a history.
Next.js (App Router), no backend. All data lives in the browser's localStorage.

## Run

    npm install
    npm run dev

## Deploy to Vercel

Push this folder to a GitHub repo and import it at vercel.com/new (no settings
or environment variables needed), or run `npx vercel` from this folder.

On your phone, open the site and use Share → Add to Home Screen.

## Where things are

- `lib/importer.ts`  parses ChatGPT output (JSON, markdown lists, tables) and holds the prompt
- `lib/store.ts`     localStorage persistence
- `components/`      Today, Workout, Plans, History, Import, Me
