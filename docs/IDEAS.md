# Heartbeat: ideas and future directions

**Current decision (Dec 2026):** keep Heartbeat barebones and for personal use.
Nothing here is planned work. It's a parking lot for ideas if it ever becomes a product.

## Positioning, if it's ever marketed

- Aimed at wellness, mostly for women, because of the cute pink theme.
- "AI workout planner for women" is already crowded, and several App Store apps
  pitch exactly that (FitHer, HerGym, Aptiva). Bigger players such as Fitbod and
  Ladder already generate and adapt workouts.
- The edge is how it feels (hearts, celebrations, glow), not "AI". Possible
  pitch: *the workout app that makes you want to come back*, with AI removing
  the effort underneath.

## AI feature ideas (most valuable first)

1. **Make me a plan:** a short chat (goal, days per week, equipment, injuries)
   that outputs a plan in the importer's JSON format. Replaces the ChatGPT
   copy-paste step.
2. **Swap this exercise:** tap an exercise and say "no barbell" or "knee hurts"
   to get an alternative for the same muscles.
3. **Weekly recap:** a cute, shareable Sunday card (workouts done, lifts that
   went up, best week this month). Analytics people actually read.
4. **Coach chat:** chat that can see the plan and history ("can I do Friday's
   workout today?").
5. **Adaptive progression:** suggest more weight after two weeks of finishing
   every set; ease off after missed weeks.
6. **Analytics dashboard:** streaks, volume per muscle group, weight trend,
   consistency calendar. Keep it about showing up, not body numbers.

## What changes if it becomes a product

- **Accounts and sync:** today all data is in localStorage on one device. Needs
  auth and a database (e.g. Supabase).
- **Server-side AI calls:** keep API keys off the client. Groq or a small Claude
  model keeps the per-user cost low.
- **Privacy:** cycle tracking is the obvious feature for this audience, but
  period data is highly sensitive, and some US states (e.g. Washington's My
  Health My Data Act) have strict consent rules. Needs explicit consent,
  delete-on-request, and no sharing with ad networks.
- **Guardrails:** keep the AI on training and consistency. No calorie targets or
  weight-loss pressure. Add a "not medical advice" line.

## Cheapest test, if ever

Build "Make me a plan" and the weekly recap, give the app to a few friends for a
month, and see whether they keep opening it without being reminded.

## Smaller ideas for personal use

- Rest timer between sets
- Log the actual weight used per set
- Form-based plan editor instead of editing JSON
