"use client";

import { useRef, useState } from "react";
import { AppData, Profile, Update } from "@/lib/types";
import { coerce } from "@/lib/store";

const FIELDS: [keyof Profile, string, string][] = [
  ["name", "Name", ""],
  ["age", "Age", "e.g. 31"],
  ["height", "Height", "e.g. 5 ft 6 in"],
  ["weight", "Current weight", "e.g. 140 lb"],
  ["goal", "Goal", "e.g. build strength, lose 10 lb"],
];

export default function Me({ data, update }: { data: AppData; update: Update }) {
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  const p = data.profile;
  const set = (k: keyof Profile, v: string) =>
    update((d) => ({ ...d, profile: { ...d.profile, [k]: v } }));

  const logWeight = () => {
    if (!p.weight.trim()) return;
    update((d) => ({
      ...d,
      weighIns: [{ date: new Date().toISOString(), weight: p.weight.trim() }, ...d.weighIns],
    }));
  };

  const summary = [
    p.sex && `Sex: ${p.sex}`,
    p.age && `Age: ${p.age}`,
    p.height && `Height: ${p.height}`,
    p.weight && `Weight: ${p.weight}`,
    p.goal && `Goal: ${p.goal}`,
    p.notes && `Notes: ${p.notes}`,
  ]
    .filter(Boolean)
    .join("\n");

  const flash = (m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(""), 2500);
  };

  const download = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `heartbeat-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const restore = async (f: File) => {
    try {
      const next = coerce(JSON.parse(await f.text()));
      if (!next) throw new Error("bad file");
      if (!window.confirm("Replace everything on this device with the backup?")) return;
      update(() => ({ ...next, session: undefined }));
      flash("Backup restored");
    } catch {
      flash("That file isn't a Heartbeat backup");
    }
  };

  return (
    <section className="stack">
      <div>
        <p className="eyebrow">Your details</p>
        <h1>Me</h1>
      </div>

      <div className="card stack tight">
        {FIELDS.slice(0, 1).map(([k, label, ph]) => (
          <label key={k} className="label">
            {label}
            <input className="field" value={p[k]} placeholder={ph} onChange={(e) => set(k, e.target.value)} />
          </label>
        ))}
        <label className="label">
          Sex
          <select className="field" value={p.sex} onChange={(e) => set("sex", e.target.value)}>
            <option value="">Not set</option>
            <option>Female</option>
            <option>Male</option>
            <option>Other</option>
          </select>
        </label>
        {FIELDS.slice(1).map(([k, label, ph]) => (
          <label key={k} className="label">
            {label}
            <input className="field" value={p[k]} placeholder={ph} onChange={(e) => set(k, e.target.value)} />
          </label>
        ))}
        <label className="label">
          Anything else
          <textarea
            className="field"
            rows={2}
            value={p.notes}
            placeholder="Injuries, equipment, schedule…"
            onChange={(e) => set("notes", e.target.value)}
          />
        </label>
        <div className="row wrap">
          <button className="btn small" onClick={logWeight} disabled={!p.weight.trim()}>
            Log today&apos;s weight
          </button>
          <button
            className="btn small"
            disabled={!summary}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(summary);
                flash("Copied, ready to paste into ChatGPT");
              } catch {
                flash("Couldn't copy");
              }
            }}
          >
            Copy my stats
          </button>
        </div>
      </div>

      {data.weighIns.length > 0 && (
        <div className="card stack tight">
          <p className="eyebrow">Weight log</p>
          <ul className="plain">
            {data.weighIns.slice(0, 12).map((w, i) => (
              <li key={w.date}>
                <span className="tnum">{w.weight}</span>
                <span className="muted tnum">
                  {new Date(w.date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                  <button
                    className="x"
                    aria-label="Remove entry"
                    onClick={() => update((d) => ({ ...d, weighIns: d.weighIns.filter((_, j) => j !== i) }))}
                  >
                    ×
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="card stack tight">
        <p className="eyebrow">Backup</p>
        <p className="muted small">
          Everything is stored in this browser on this device. Download a backup
          now and then, or to move to a new phone.
        </p>
        <div className="row wrap">
          <button className="btn small" onClick={download}>
            Download backup
          </button>
          <button className="btn small" onClick={() => file.current?.click()}>
            Restore from backup
          </button>
          <input
            ref={file}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) restore(f);
              e.target.value = "";
            }}
          />
        </div>
      </div>
      {msg && <p className="toast" role="status">{msg}</p>}
    </section>
  );
}
