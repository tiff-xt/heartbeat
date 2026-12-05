"use client";

import { useMemo } from "react";
import { AppData, HistoryEntry } from "@/lib/types";
import { startOfWeek } from "@/lib/store";
import Heart from "@/components/Heart";

const LINES = [
  "You showed up and showed off.",
  "That was all heart.",
  "Stronger than yesterday.",
  "Future you says thank you.",
  "Sweat now, sparkle later.",
  "One more for the highlight reel.",
];
const COLORS = ["#ff3fae", "#ff5cc6", "#b9a2f7", "#ffb3e6", "#ff8fd6"];

export default function Celebration({
  entry,
  data,
  onClose,
}: {
  entry: HistoryEntry;
  data: AppData;
  onClose: () => void;
}) {
  const bits = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 3,
        dur: 3 + Math.random() * 3,
        size: 12 + Math.random() * 24,
        drift: (Math.random() - 0.5) * 140,
        rot: (Math.random() - 0.5) * 120,
        color: COLORS[i % COLORS.length],
        char: i % 6 === 0 ? "✦" : "♥",
      })),
    []
  );
  const line = useMemo(() => LINES[Math.floor(Math.random() * LINES.length)], []);

  const sets = entry.exercises.reduce((n, e) => n + e.setsDone, 0);
  const thisWeek = data.history.filter((h) => Date.parse(h.date) >= startOfWeek()).length;
  const week = data.programs
    .find((p) => p.id === entry.programId)
    ?.weeks.find((w) => w.id === entry.weekId);
  const doneDays = new Set(
    data.history
      .filter((h) => h.programId === entry.programId && h.weekId === entry.weekId)
      .map((h) => h.dayId)
  );
  const weekDone = !!week && week.days.every((d) => doneDays.has(d.id));
  const name = data.profile.name.trim().split(/\s+/)[0];

  return (
    <div className="cheer" role="dialog" aria-modal="true" aria-label="Workout complete">
      {bits.map((b, i) => (
        <span
          key={i}
          className="bit"
          aria-hidden
          style={
            {
              left: `${b.left}%`,
              fontSize: b.size,
              color: b.color,
              animationDelay: `${b.delay}s`,
              animationDuration: `${b.dur}s`,
              "--drift": `${b.drift}px`,
              "--rot": `${b.rot}deg`,
            } as React.CSSProperties
          }
        >
          {b.char}
        </span>
      ))}
      <div className="cheer-card">
        <div className="big-heart">
          <Heart on size={112} />
        </div>
        <p className="eyebrow">{weekDone ? `${entry.weekLabel} complete` : "Workout complete"}</p>
        <h2>{weekDone ? "Whole week, done!" : name ? `Good job, ${name}!` : "Good job!"}</h2>
        <p className="muted">{line}</p>
        <div className="cheer-stats">
          <div>
            <b className="tnum">{sets}</b>
            <span>sets</span>
          </div>
          <div>
            <b className="tnum">{entry.minutes}</b>
            <span>min</span>
          </div>
          <div>
            <b className="tnum">{thisWeek}</b>
            <span>this week</span>
          </div>
        </div>
        {week && (
          <div className="lives big" aria-label={`${doneDays.size} of ${week.days.length} workouts done this week`}>
            {week.days.map((d) => (
              <Heart key={d.id} on={doneDays.has(d.id)} size={26} />
            ))}
          </div>
        )}
        <button className="btn primary wide" autoFocus onClick={onClose}>
          Yay ♥
        </button>
      </div>
    </div>
  );
}
