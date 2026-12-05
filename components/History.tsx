"use client";

import Heart from "@/components/Heart";
import { useState } from "react";
import { AppData, Update } from "@/lib/types";

function startOfWeek(): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // Monday
  return d.getTime();
}

export default function History({ data, update }: { data: AppData; update: Update }) {
  const [open, setOpen] = useState<string | null>(null);
  const weekStart = startOfWeek();
  const thisWeek = data.history.filter((h) => Date.parse(h.date) >= weekStart).length;
  const groups = new Map<string, typeof data.history>();
  for (const h of data.history) {
    const key = new Date(h.date).toLocaleDateString(undefined, { month: "long", year: "numeric" });
    groups.set(key, [...(groups.get(key) ?? []), h]);
  }

  return (
    <section className="stack">
      <div>
        <p className="eyebrow">Completed workouts</p>
        <h1>History</h1>
      </div>
      <div className="stats">
        <div className="stat">
          <span className="stat-n tnum"><Heart on size={22} /> {thisWeek}</span>
          <span className="muted small">this week</span>
        </div>
        <div className="stat">
          <span className="stat-n tnum"><Heart on size={22} /> {data.history.length}</span>
          <span className="muted small">all time</span>
        </div>
      </div>
      {!data.history.length && (
        <p className="muted">Finished workouts show up here with what you checked off.</p>
      )}
      {[...groups.entries()].map(([month, entries]) => (
        <div key={month} className="stack tight">
          <p className="eyebrow">{month}</p>
          <ul className="list">
            {entries.map((h) => {
              const sets = h.exercises.reduce((n, e) => n + e.sets, 0);
              const done = h.exercises.reduce((n, e) => n + e.setsDone, 0);
              const isOpen = open === h.id;
              return (
                <li key={h.id} className="card">
                  <button
                    className="ex-head"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? null : h.id)}
                  >
                    <span className="date tnum" aria-hidden>
                      <b>{new Date(h.date).getDate()}</b>
                      {new Date(h.date).toLocaleDateString(undefined, { weekday: "short" })}
                    </span>
                    <span className="grow">
                      <span className="card-title">{h.dayName}</span>
                      <span className="muted small">
                        {h.programName} · {h.weekLabel}
                      </span>
                      <span className="muted small tnum">
                        {done === sets ? "All sets ♥" : `${done}/${sets} sets`} · {h.minutes} min
                      </span>
                    </span>
                  </button>
                  {isOpen && (
                    <div className="detail-block">
                      <ul className="plain">
                        {h.exercises.map((e, i) => (
                          <li key={i} className={e.setsDone >= e.sets ? "" : "partial"}>
                            <span>{e.name}</span>
                            <span className="muted tnum">
                              {e.setsDone}/{e.sets}
                              {e.reps ? ` × ${e.reps}` : ""}
                              {e.weight ? ` · ${e.weight}` : ""}
                            </span>
                          </li>
                        ))}
                      </ul>
                      {h.notes && <p className="note">{h.notes}</p>}
                      <button
                        className="btn small danger"
                        onClick={() => {
                          if (!window.confirm("Remove this workout from history?")) return;
                          update((d) => ({ ...d, history: d.history.filter((x) => x.id !== h.id) }));
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}
