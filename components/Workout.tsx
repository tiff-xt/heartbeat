"use client";

import Heart from "@/components/Heart";
import { useEffect, useState } from "react";
import ExerciseGuide from "@/components/ExerciseGuide";
import { loadGuides } from "@/lib/exercises";
import { AppData, Exercise, HistoryEntry, Update } from "@/lib/types";
import { uid } from "@/lib/store";

export default function Workout({
  data,
  update,
  onFinish,
}: {
  data: AppData;
  update: Update;
  onFinish: (entry: HistoryEntry) => void;
}) {
  const s = data.session!;
  const program = data.programs.find((p) => p.id === s.programId);
  const week = program?.weeks.find((w) => w.id === s.weekId);
  const day = week?.days.find((d) => d.id === s.dayId);
  const missing = !program || !week || !day;
  const [guideFor, setGuideFor] = useState<Exercise | null>(null);

  // Warm the guide library in the background so "How to" opens instantly.
  useEffect(() => {
    const t = setTimeout(() => loadGuides().catch(() => {}), 800);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (missing) update((d) => ({ ...d, session: undefined }));
  }, [missing, update]);
  if (missing) return null;

  const total = day.exercises.reduce((n, e) => n + e.sets, 0);
  const ticked = day.exercises.reduce(
    (n, e) => n + Math.min(s.done[e.id] ?? 0, e.sets),
    0
  );

  const allDone = total > 0 && ticked >= total;
  const pct = total ? (ticked / total) * 100 : 0;

  const setDone = (exId: string, n: number) => {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(8);
    update((d) =>
      d.session
        ? { ...d, session: { ...d.session, done: { ...d.session.done, [exId]: n } } }
        : d
    );
  };

  const finish = () => {
    if (ticked < total && !window.confirm("Some sets aren't checked off. Save the workout anyway?")) return;
    const entry: HistoryEntry = {
      id: uid(),
      date: new Date().toISOString(),
      programId: program.id,
      weekId: week.id,
      dayId: day.id,
      programName: program.name,
      focus: program.focus,
      weekLabel: week.label,
      dayName: day.name,
      minutes: Math.max(1, Math.round((Date.now() - Date.parse(s.startedAt)) / 60000)),
      notes: s.notes.trim() || undefined,
      exercises: day.exercises.map((e) => ({
        name: e.name,
        sets: e.sets,
        reps: e.reps,
        weight: e.weight,
        setsDone: Math.min(s.done[e.id] ?? 0, e.sets),
      })),
    };
    update((d) => ({ ...d, session: undefined, history: [entry, ...d.history] }));
    onFinish(entry);
    window.scrollTo(0, 0);
  };

  const discard = () => {
    if (ticked > 0 && !window.confirm("Discard this workout? Nothing will be saved to history.")) return;
    update((d) => ({ ...d, session: undefined }));
  };

  return (
    <section className="stack">
      <div>
        <button className="link" onClick={discard}>
          ← Back without saving
        </button>
        <p className="eyebrow">
          {program.name} · {week.label}
        </p>
        <h1>{day.name}</h1>
      </div>

      <div
        className={allDone ? "progress full" : "progress"}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={ticked}
      >
        <div className="bar" style={{ width: `${pct}%` }} />
        <span className="rider" style={{ left: `${pct}%` }}>
          <Heart on size={20} />
        </span>
      </div>
      <p className="muted small tnum">
        {allDone ? "All sets done ♥" : `${ticked} of ${total} sets`}
      </p>

      <ul className="list">
        {day.exercises.map((e) => {
          const n = Math.min(s.done[e.id] ?? 0, e.sets);
          const complete = n >= e.sets;
          const detail = [
            e.reps ? `${e.sets} × ${e.reps}` : e.sets > 1 ? `${e.sets} sets` : "",
            e.weight,
          ]
            .filter(Boolean)
            .join(" · ");
          return (
            <li key={e.id} className={complete ? "card ex done" : "card ex"}>
              <button
                className="ex-head"
                aria-pressed={complete}
                onClick={() => setDone(e.id, complete ? 0 : e.sets)}
              >
                <Heart on={complete} burst />
                <span className="grow">
                  <span className="card-title">{e.name}</span>
                  {detail && <span className="detail tnum">{detail}</span>}
                  {e.notes && <span className="muted small">{e.notes}</span>}
                </span>
              </button>
              <button
                className="info"
                aria-label={`How to do ${e.name}`}
                onClick={() => setGuideFor(e)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
                  <path d="M4 5.5C4 4.7 4.7 4 5.5 4H10c1.1 0 2 .9 2 2v14c0-.8-.7-1.5-1.5-1.5h-5c-.8 0-1.5-.7-1.5-1.5V5.5zM20 5.5c0-.8-.7-1.5-1.5-1.5H14c-1.1 0-2 .9-2 2v14c0-.8.7-1.5 1.5-1.5h5c.8 0 1.5-.7 1.5-1.5V5.5z" />
                </svg>
                How to
              </button>
              {e.sets > 1 && (
                <div className="sets" aria-label={`Sets for ${e.name}`}>
                  {Array.from({ length: e.sets }, (_, i) => (
                    <button
                      key={i}
                      className={i < n ? "set on" : "set"}
                      aria-pressed={i < n}
                      aria-label={`Set ${i + 1}`}
                      onClick={() => setDone(e.id, n === i + 1 ? i : i + 1)}
                    >
                      {i < n ? "♥" : i + 1}
                    </button>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <textarea
        className="field"
        rows={2}
        placeholder="Notes for this workout (optional)"
        value={s.notes}
        onChange={(e) =>
          update((d) => (d.session ? { ...d, session: { ...d.session, notes: e.target.value } } : d))
        }
      />
      {guideFor && (
        <ExerciseGuide exercise={guideFor} data={data} update={update} onClose={() => setGuideFor(null)} />
      )}
      <button className={allDone ? "btn primary ready" : "btn primary"} onClick={finish}>
        Finish workout ♥
      </button>
    </section>
  );
}
