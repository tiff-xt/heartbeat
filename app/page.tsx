import Link from "next/link";
import Heart from "@/components/Heart";
import { site } from "@/lib/site";
import "./landing.css";

const FEATURES = [
  {
    title: "Paste a plan from ChatGPT",
    body: "Copy one prompt into ChatGPT, paste the reply back, preview it and save. The parser also handles plain markdown lists and tables.",
  },
  {
    title: "Hearts, not checkboxes",
    body: "Tap each set as you go. Hearts fill with a sparkle and a heart rides the progress bar to the finish.",
  },
  {
    title: "A little party when you finish",
    body: "Floating hearts, your stats for the day and a row of hearts for the week. Finish every workout in a week and the message changes.",
  },
  {
    title: "Plans for every phase",
    body: "Save several multi-week plans, each with its own focus, and switch between them as your goals change.",
  },
  {
    title: "History that remembers",
    body: "Every finished workout keeps the sets you did, how long it took and your notes, grouped by month.",
  },
  {
    title: "Form guides built in",
    body: "Every exercise has a How to button with start and finish photos and step-by-step form, matched from an 870-exercise library.",
  },
];

const BUILD = [
  ["Next.js App Router + React 19 + TypeScript", "No UI or animation libraries. Every component and effect is hand-built."],
  ["Forgiving import parser", "Finds a plan in JSON, fenced code, markdown headings, bullet lists or tables, and normalizes it to one shape."],
  ["Local-first", "State lives in localStorage with versioned backup and restore. There's no backend to run or pay for."],
  ["Motion with restraint", "CSS keyframes, spring easing and scroll-driven view timelines. All of it switches off with Reduce Motion."],
  ["Installable PWA", "Web manifest, home-screen icons and safe-area aware layout for iPhone."],
  ["Accessible by default", "Real buttons, aria-pressed set toggles, a progressbar role and visible focus states."],
];

const DEMO = [
  { name: "Barbell hip thrust", detail: "4 × 8-10 · 135 lb", sets: 4 },
  { name: "Romanian deadlift", detail: "3 × 10 · 95 lb", sets: 3 },
  { name: "Incline walk", detail: "1 × 10 min", sets: 0 },
];

function Phone() {
  return (
    <div className="phone" aria-hidden>
      <div className="phone-screen">
        <p className="p-eyebrow">♥ Week 1</p>
        <p className="p-title">Lower body</p>
        <div className="p-progress">
          <div className="p-bar" />
          <span className="p-rider">
            <Heart on size={14} />
          </span>
        </div>
        {DEMO.map((e, i) => (
          <div key={e.name} className={`p-card p-card-${i}`}>
            <div className="p-head">
              <span className={`p-heart p-heart-${i}`}>
                <Heart size={20} />
                <Heart on size={20} />
              </span>
              <span>
                <span className="p-name">{e.name}</span>
                <span className="p-detail">{e.detail}</span>
              </span>
            </div>
            {e.sets > 0 && (
              <div className="p-sets">
                {Array.from({ length: e.sets }, (_, s) => (
                  <span key={s} className={`p-set p-set-${i}-${s}`}>
                    {s + 1}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
        <div className="p-finish">Finish workout ♥</div>
        <div className="p-cheer">
          <Heart on size={54} />
          <p>Good job!</p>
          <span>♥ ♥ ♡</span>
        </div>
      </div>
    </div>
  );
}

export default function Landing() {
  const links = [
    ["GitHub", site.github],
    ["Portfolio", site.portfolio],
    ["LinkedIn", site.linkedin],
  ].filter(([, href]) => href);

  return (
    <div className="landing">
      <header className="l-nav">
        <span className="l-brand">
          <Heart on size={22} /> Heartbeat
        </span>
        <Link href="/app" className="l-link">
          Open app
        </Link>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">A personal project</p>
          <h1>
            A workout tracker that feels like a <span className="shine">little celebration</span>.
          </h1>
          <p className="lede">
            Heartbeat turns a workout plan into a tap-to-complete checklist on your
            phone. Plans come straight from a ChatGPT conversation, and finishing a
            workout gets a shower of hearts.
          </p>
          <div className="row wrap">
            <Link href="/app?demo" className="btn primary">
              Try it with a sample plan
            </Link>
            {site.github && (
              <a href={site.github} className="btn">
                View the code
              </a>
            )}
          </div>
          <p className="muted small">Best on your phone. No sign-up, nothing leaves your browser.</p>
        </div>
        <Phone />
      </section>

      <section className="l-section">
        <p className="eyebrow">How it works</p>
        <h2>From chat to checklist in three steps</h2>
        <ol className="steps">
          <li>
            <b>1</b>
            <span>
              <strong>Plan it with ChatGPT.</strong> Talk through your goals, then send
              the one prompt Heartbeat gives you.
            </span>
          </li>
          <li>
            <b>2</b>
            <span>
              <strong>Paste and preview.</strong> Every week, day and exercise is parsed
              and shown before anything is saved.
            </span>
          </li>
          <li>
            <b>3</b>
            <span>
              <strong>Tap through your sets.</strong> Hearts fill in, history fills up,
              and the week&apos;s hearts light up one by one.
            </span>
          </li>
        </ol>
      </section>

      <section className="l-section">
        <p className="eyebrow">Features</p>
        <h2>Small app, lots of heart</h2>
        <div className="features">
          {FEATURES.map((f) => (
            <div key={f.title} className="feature">
              <Heart on size={22} />
              <h3>{f.title}</h3>
              <p className="muted">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="l-section">
        <p className="eyebrow">Under the hood</p>
        <h2>How it&apos;s built</h2>
        <dl className="build">
          {BUILD.map(([t, d]) => (
            <div key={t}>
              <dt>{t}</dt>
              <dd className="muted">{d}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="l-cta">
        <span className="beat">
          <Heart on size={64} />
        </span>
        <h2>Take it for a spin</h2>
        <p className="muted">The demo loads a four-week sample plan you can tap through.</p>
        <Link href="/app?demo" className="btn primary">
          Open the demo
        </Link>
      </section>

      <footer className="l-footer">
        <span>
          Designed and built by {site.author} <span className="heart-text">♥</span>
        </span>
        {links.length > 0 && (
          <span className="row wrap">
            {links.map(([label, href]) => (
              <a key={label} href={href} className="l-link">
                {label}
              </a>
            ))}
          </span>
        )}
      </footer>
    </div>
  );
}
