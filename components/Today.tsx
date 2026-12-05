"use client";

import Heart from "@/components/Heart";
import { AppData, Update } from "@/lib/types";
import type { Tab } from "@/lib/types";

export default function Today({
  data,
  update,
  go,
}: {
  data: AppData;
  update: Update;
  go: (t: Tab) => void;
}) {
  const program =
    data.programs.find((p) => p.id === data.activeProgramId) ?? data.programs[0];

  if (!program) {
    return (
      <section className="stack">
        <span className="beat">
          <Heart on size={56} />
        </span>
        <p className="eyebrow">Heartbeat</p>
        <h1>No plan yet</h1>
        <p className="muted">
          Paste the plan you built in ChatGPT and it becomes a checklist for each
          workout.
        </p>
        <button className="btn primary" onClick={() => go("import")}>
          Import a plan
        </button>
      </section>
    );
  }

  const week =
    program.weeks.find((w) => w.id === data.weekByProgram[program.id]) ??
    program.weeks[0];
  const doneIn = (weekId: string) =>
    new Set(
      data.history
        .filter((h) => h.programId === program.id && h.weekId === weekId)
        .map((h) => h.dayId)
    );
  const done = doneIn(week.id);

  const nextId = week.days.find((d) => !done.has(d.id))?.id;
  const hour = new Date().getHours();
  const hello = hour < 5 ? "Up late" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const first = data.profile.name.trim().split(/\s+/)[0];

  const start = (dayId: string) =>
    update((d) => ({
      ...d,
      session: {
        programId: program.id,
        weekId: week.id,
        dayId,
        startedAt: new Date().toISOString(),
        done: {},
        notes: "",
      },
    }));

  return (
    <section className="stack">
      <div>
        <p className="hello">
          {hello}
          {first ? `, ${first}` : ""} <span className="twinkle">✦</span>
        </p>
        <p className="eyebrow">{program.focus || "Current plan"}</p>
        {data.programs.length > 1 ? (
          <select
            className="title-select"
            aria-label="Current plan"
            value={program.id}
            onChange={(e) => update((d) => ({ ...d, activeProgramId: e.target.value }))}
          >
            {data.programs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        ) : (
          <h1>{program.name}</h1>
        )}
      </div>

      {program.weeks.length > 1 && (
        <div className="pills" role="tablist" aria-label="Week">
          {program.weeks.map((w) => {
            const n = doneIn(w.id).size;
            const full = n >= w.days.length;
            return (
              <button
                key={w.id}
                role="tab"
                aria-selected={w.id === week.id}
                className={w.id === week.id ? "pill on" : "pill"}
                onClick={() =>
                  update((d) => ({
                    ...d,
                    weekByProgram: { ...d.weekByProgram, [program.id]: w.id },
                  }))
                }
              >
                {w.label}
                <span className="pill-count">{full ? "♥" : `${n}/${w.days.length}`}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="row between">
        <p className="eyebrow">
          {week.label} · {done.size} of {week.days.length} done
        </p>
        <span className="lives">
          {week.days.map((d) => (
            <Heart key={d.id} on={done.has(d.id)} size={18} />
          ))}
        </span>
      </div>

      <ul className="list">
        {week.days.map((day) => {
          const isDone = done.has(day.id);
          return (
            <li key={day.id}>
              <button className={isDone ? "card day done" : day.id === nextId ? "card day next" : "card day"} onClick={() => start(day.id)}>
                <Heart on={isDone} />
                <span className="grow">
                  <span className="card-title">{day.name}</span>
                  <span className="muted small">
                    {day.exercises.length} {day.exercises.length === 1 ? "exercise" : "exercises"}
                    {isDone ? " · completed" : ""}
                  </span>
                </span>
                <span className="go" aria-hidden>
                  {isDone ? "Again" : "Start"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
