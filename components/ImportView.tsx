"use client";

import { useMemo, useState } from "react";
import { Update } from "@/lib/types";
import { CHATGPT_PROMPT, parsePlan } from "@/lib/importer";
import type { Tab } from "@/lib/types";

export default function ImportView({ update, go }: { update: Update; go: (t: Tab) => void }) {
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const [focus, setFocus] = useState("");
  const [copied, setCopied] = useState(false);
  const result = useMemo(() => parsePlan(text), [text]);
  const single = result.programs.length === 1 ? result.programs[0] : null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CHATGPT_PROMPT);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const save = () => {
    const programs = result.programs.map((p) =>
      single
        ? { ...p, name: name.trim() || p.name, focus: focus.trim() || p.focus }
        : p
    );
    update((d) => ({
      ...d,
      programs: [...d.programs, ...programs],
      activeProgramId: programs[0].id,
    }));
    setText("");
    go("today");
  };

  return (
    <section className="stack">
      <div>
        <p className="eyebrow">From ChatGPT</p>
        <h1>Import a plan</h1>
      </div>

      <div className="card stack tight">
        <p className="step">
          <b>1</b> Send this to the ChatGPT chat that has your plan
        </p>
        <button className="btn" onClick={copy}>
          {copied ? "Copied" : "Copy the prompt"}
        </button>
        <details>
          <summary className="muted small">See the prompt</summary>
          <textarea className="field mono" rows={8} readOnly value={CHATGPT_PROMPT} />
        </details>
      </div>

      <div className="card stack tight">
        <p className="step">
          <b>2</b> Paste what it gives you
        </p>
        <textarea
          className="field mono"
          rows={8}
          spellCheck={false}
          placeholder="Paste here. The JSON from step 1 imports most reliably, but a plan copied straight from the chat usually works too."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        {text.trim() && !result.programs.length && (
          <p className="error">
            Couldn&apos;t find any workouts in that. Try the prompt from step 1.
          </p>
        )}
      </div>

      {result.programs.length > 0 && (
        <div className="card stack tight">
          <p className="step">
            <b>3</b> Check it and save
          </p>
          {single && (
            <>
              <label className="label">
                Name
                <input
                  className="field"
                  value={name}
                  placeholder={single.name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <label className="label">
                Focus
                <input
                  className="field"
                  value={focus}
                  placeholder={single.focus || "e.g. strength, glutes, cut"}
                  onChange={(e) => setFocus(e.target.value)}
                />
              </label>
            </>
          )}
          {result.programs.map((p) => (
            <div key={p.id} className="preview">
              {!single && <p className="card-title">{p.name}</p>}
              {p.weeks.map((w) => (
                <details key={w.id} open={p.weeks.length === 1}>
                  <summary>
                    {w.label} <span className="muted small">· {w.days.length} workouts</span>
                  </summary>
                  {w.days.map((d) => (
                    <div key={d.id} className="preview-day">
                      <p className="small strong">{d.name}</p>
                      <ul className="plain">
                        {d.exercises.map((e) => (
                          <li key={e.id}>
                            <span>{e.name}</span>
                            <span className="muted tnum">
                              {e.reps ? `${e.sets} × ${e.reps}` : ""}
                              {e.weight ? ` · ${e.weight}` : ""}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </details>
              ))}
            </div>
          ))}
          <button className="btn primary" onClick={save}>
            Save {result.programs.length > 1 ? `${result.programs.length} plans` : "plan"}
          </button>
        </div>
      )}
    </section>
  );
}
