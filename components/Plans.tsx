"use client";

import { useState } from "react";
import { AppData, Program, Update } from "@/lib/types";
import { uid } from "@/lib/store";
import { weeksFromJson, weeksToJson } from "@/lib/importer";
import type { Tab } from "@/lib/types";

function Editor({
  program,
  onSave,
  onCancel,
}: {
  program: Program;
  onSave: (p: Program) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(program.name);
  const [focus, setFocus] = useState(program.focus ?? "");
  const [json, setJson] = useState(() => weeksToJson(program));
  const [error, setError] = useState("");

  const save = () => {
    const weeks = weeksFromJson(json, program);
    if (!weeks) {
      setError("That isn't valid plan JSON. Check for a missing comma, quote or bracket.");
      return;
    }
    onSave({ ...program, name: name.trim() || program.name, focus: focus.trim() || undefined, weeks });
  };

  return (
    <div className="stack">
      <label className="label">
        Name
        <input className="field" value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="label">
        Focus
        <input
          className="field"
          value={focus}
          placeholder="e.g. strength, glutes, cut"
          onChange={(e) => setFocus(e.target.value)}
        />
      </label>
      <label className="label">
        Weeks, days and exercises
        <textarea
          className="field mono"
          rows={14}
          spellCheck={false}
          value={json}
          onChange={(e) => {
            setJson(e.target.value);
            setError("");
          }}
        />
      </label>
      {error && <p className="error">{error}</p>}
      <div className="row">
        <button className="btn primary" onClick={save}>
          Save
        </button>
        <button className="btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}

export default function Plans({
  data,
  update,
  go,
}: {
  data: AppData;
  update: Update;
  go: (t: Tab) => void;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  const activeId = data.programs.find((p) => p.id === data.activeProgramId)?.id ?? data.programs[0]?.id;

  const duplicate = (p: Program) =>
    update((d) => ({
      ...d,
      programs: [
        ...d.programs,
        {
          ...p,
          id: uid(),
          name: `${p.name} (copy)`,
          createdAt: new Date().toISOString(),
          weeks: p.weeks.map((w) => ({
            ...w,
            id: uid(),
            days: w.days.map((day) => ({
              ...day,
              id: uid(),
              exercises: day.exercises.map((e) => ({ ...e, id: uid() })),
            })),
          })),
        },
      ],
    }));

  const remove = (p: Program) => {
    if (!window.confirm(`Delete "${p.name}"? Your history stays.`)) return;
    update((d) => ({
      ...d,
      programs: d.programs.filter((x) => x.id !== p.id),
      activeProgramId: d.activeProgramId === p.id ? undefined : d.activeProgramId,
    }));
  };

  return (
    <section className="stack">
      <div>
        <p className="eyebrow">Saved plans</p>
        <h1>Plans</h1>
      </div>
      {!data.programs.length && <p className="muted">Nothing saved yet.</p>}
      <ul className="list">
        {data.programs.map((p) => {
          const active = p.id === activeId;
          const days = p.weeks.reduce((n, w) => n + w.days.length, 0);
          return (
            <li key={p.id} className={active ? "card plan active" : "card plan"}>
              {editing === p.id ? (
                <Editor
                  program={p}
                  onCancel={() => setEditing(null)}
                  onSave={(next) => {
                    update((d) => ({
                      ...d,
                      programs: d.programs.map((x) => (x.id === next.id ? next : x)),
                    }));
                    setEditing(null);
                  }}
                />
              ) : (
                <>
                  <div className="row between">
                    <span className="card-title">{p.name}</span>
                    {active && <span className="chip on">Current</span>}
                  </div>
                  <p className="muted small">
                    {[p.focus, `${p.weeks.length} ${p.weeks.length === 1 ? "week" : "weeks"}`, `${days} workouts`]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <div className="row wrap">
                    {!active && (
                      <button
                        className="btn small primary"
                        onClick={() => {
                          update((d) => ({ ...d, activeProgramId: p.id }));
                          go("today");
                        }}
                      >
                        Make current
                      </button>
                    )}
                    <button className="btn small" onClick={() => setEditing(p.id)}>
                      Edit
                    </button>
                    <button className="btn small" onClick={() => duplicate(p)}>
                      Duplicate
                    </button>
                    <button className="btn small danger" onClick={() => remove(p)}>
                      Delete
                    </button>
                  </div>
                </>
              )}
            </li>
          );
        })}
      </ul>
      <button className="btn" onClick={() => go("import")}>
        Import another plan
      </button>
    </section>
  );
}
