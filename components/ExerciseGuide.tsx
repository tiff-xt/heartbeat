"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AppData, Exercise, Update } from "@/lib/types";
import { Guide, guideImages, guideKey, loadGuides, matchGuide, searchGuides } from "@/lib/exercises";
import Heart from "@/components/Heart";

function Frames({ guide }: { guide: Guide }) {
  const urls = guideImages(guide);
  const [loaded, setLoaded] = useState(0);
  const [failed, setFailed] = useState(false);

  if (!urls.length || failed) {
    return (
      <div className="frames empty">
        <Heart on size={44} />
        <span className="muted small">No picture for this one</span>
      </div>
    );
  }
  return (
    <div className={`frames${loaded >= urls.length ? " ready" : ""}${urls.length > 1 ? " two" : ""}`}>
      {urls.map((u, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={u}
          src={u}
          alt={i === 0 ? `${guide.name}: starting position` : `${guide.name}: end position`}
          className={`frame f${i}`}
          onLoad={() => setLoaded((n) => n + 1)}
          onError={() => setFailed(true)}
        />
      ))}
      {urls.length > 1 && (
        <span className="frame-tags" aria-hidden>
          <span className="t0">Start</span>
          <span className="t1">Finish</span>
        </span>
      )}
    </div>
  );
}

export default function ExerciseGuide({
  exercise,
  data,
  update,
  onClose,
}: {
  exercise: Exercise;
  data: AppData;
  update: Update;
  onClose: () => void;
}) {
  const [guides, setGuides] = useState<Guide[] | null>(null);
  const [error, setError] = useState(false);
  const [picking, setPicking] = useState(false);
  const [query, setQuery] = useState("");
  const sheet = useRef<HTMLDivElement>(null);
  const key = guideKey(exercise.name);
  const picked = data.guides[key];

  useEffect(() => {
    loadGuides()
      .then(setGuides)
      .catch(() => setError(true));
  }, []);

  // Escape closes; keep the page behind from scrolling.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sheet.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const guide = useMemo(() => {
    if (!guides || picked === "none") return null;
    if (picked) return guides.find((g) => g.id === picked) ?? matchGuide(exercise.name, guides);
    return matchGuide(exercise.name, guides);
  }, [guides, picked, exercise.name]);

  const results = useMemo(
    () => (guides && query.trim() ? searchGuides(query, guides) : []),
    [guides, query]
  );

  const choose = (id: string | undefined) => {
    update((d) => {
      const next = { ...d.guides };
      if (id === undefined) delete next[key];
      else next[key] = id;
      return { ...d, guides: next };
    });
    setPicking(false);
    setQuery("");
  };

  const planLine = [exercise.reps ? `${exercise.sets} × ${exercise.reps}` : "", exercise.weight]
    .filter(Boolean)
    .join(" · ");
  const steps = guide?.steps.length ? guide.steps : exercise.howTo ?? [];
  const planSteps = guide?.steps.length && exercise.howTo?.length ? exercise.howTo : null;

  return (
    <div className="sheet-wrap" onClick={onClose}>
      <div
        ref={sheet}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={`How to do ${exercise.name}`}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="grab" aria-hidden />
        <div className="row between top">
          <div>
            <p className="eyebrow">How to</p>
            <h2 className="sheet-title">{exercise.name}</h2>
            {planLine && <p className="detail tnum">{planLine}</p>}
          </div>
          <button className="close" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>

        {!guides && !error && <div className="frames loading" aria-label="Loading guide" />}
        {error && (
          <p className="muted small">Couldn&apos;t load the exercise guides. Check your connection and try again.</p>
        )}

        {guide && <Frames key={guide.id} guide={guide} />}

        {guide && (
          <div className="chips">
            {guide.muscles.map((m) => (
              <span key={m} className="chip on">
                {m}
              </span>
            ))}
            {guide.equipment && guide.equipment !== "body only" && <span className="chip">{guide.equipment}</span>}
            {guide.equipment === "body only" && <span className="chip">no equipment</span>}
            {guide.level && <span className="chip">{guide.level}</span>}
          </div>
        )}

        {exercise.notes && <p className="note-pill">♥ {exercise.notes}</p>}

        {steps.length > 0 && (
          <ol className="how">
            {steps.map((s, i) => (
              <li key={i}>
                <b>{i + 1}</b>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        )}

        {planSteps && (
          <div className="stack tight">
            <p className="eyebrow">From your plan</p>
            <ul className="tips">
              {planSteps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        )}

        {guides && !guide && !steps.length && (
          <p className="muted">
            No guide for this one yet. Search below to link one, or re-import your plan with the latest
            prompt so ChatGPT includes how-to steps.
          </p>
        )}

        {guides && (
          <div className="stack tight change">
            {guide && !picking && (
              <p className="muted small">
                Showing <b>{guide.name}</b>.{" "}
                <button className="inline-link" onClick={() => setPicking(true)}>
                  Not quite right?
                </button>
              </p>
            )}
            {(picking || !guide) && (
              <>
                <input
                  className="field"
                  type="search"
                  placeholder="Search exercises, e.g. hip thrust"
                  value={query}
                  autoFocus={picking}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {results.length > 0 && (
                  <ul className="results">
                    {results.map((g) => (
                      <li key={g.id}>
                        <button onClick={() => choose(g.id)}>
                          <span>{g.name}</span>
                          <span className="muted small">{g.muscles.join(", ")}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="row wrap">
                  {picked && (
                    <button className="btn small" onClick={() => choose(undefined)}>
                      Go back to automatic
                    </button>
                  )}
                  {guide && (
                    <button className="btn small" onClick={() => choose("none")}>
                      Hide guide for this exercise
                    </button>
                  )}
                  {picking && (
                    <button className="btn small" onClick={() => setPicking(false)}>
                      Cancel
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {guide && (
          <p className="credit">
            Guide and photos from{" "}
            <a href="https://github.com/yuhonas/free-exercise-db" target="_blank" rel="noreferrer">
              free-exercise-db
            </a>{" "}
            (public domain).
          </p>
        )}
      </div>
    </div>
  );
}
