/* eslint-disable @typescript-eslint/no-explicit-any */
import { Day, Exercise, Program, Week } from "./types";

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

export type ParseResult = {
  programs: Program[];
  source: "json" | "text" | "none";
};

export const CHATGPT_PROMPT = `Take the workout plan we've built in this conversation and output it as JSON only, in a single code block with no commentary, using exactly this shape:

{
  "name": "short plan name",
  "focus": "what this block is focused on, e.g. strength, hypertrophy, cut",
  "weeks": [
    {
      "label": "Week 1",
      "days": [
        {
          "name": "Monday - Lower body",
          "exercises": [
            {
              "name": "Back squat",
              "sets": 4,
              "reps": "6-8",
              "weight": "135 lb",
              "notes": "2 min rest",
              "howTo": ["Bar on upper back, feet shoulder-width", "Sit hips back and down until thighs are parallel", "Drive up through your whole foot"]
            }
          ]
        }
      ]
    }
  ]
}

Rules:
- Include every week of the plan as its own entry in "weeks", even when weeks repeat.
- "sets" is a number. "reps" is a string ("10", "6-8", "30 sec", "AMRAP").
- "weight" and "notes" are optional. Leave them out when not specified.
- "howTo" is 2-4 short, plain steps on how to do the exercise with good form.
- Include warm-ups, cardio and conditioning as exercises (sets: 1, reps = the duration or distance).
- Leave rest days out.`;

const str = (v: unknown): string => (v == null ? "" : String(v).trim());

const REPS =
  "(\\d+(?:\\s*(?:-|–|to)\\s*\\d+)?(?:\\s*(?:reps?|seconds?|secs?|s|minutes?|mins?|each side|per side|\\/side|each)\\b)?|amrap|max|to failure)";
const SETS_REPS = new RegExp(
  "(\\d+)\\s*(?:sets?\\s*(?:of|x|×)?|[x×])\\s*" + REPS,
  "i"
);

function clampSets(n: unknown): number {
  const v = typeof n === "number" ? n : parseInt(str(n), 10);
  return Number.isFinite(v) && v > 0 ? Math.min(Math.round(v), 20) : 1;
}

/** "Back squat – 4x6-8 @ 135 lb (2 min rest)" -> Exercise */
export function exerciseFromLine(line: string): Exercise | null {
  const m = line.match(SETS_REPS);
  if (!m || m.index === undefined) return null;
  const before = line.slice(0, m.index).replace(/[\s:\-–—|,(@]+$/, "").trim();
  let after = line.slice(m.index + m[0].length).trim();
  let name = before;
  if (!name) {
    name = after.replace(/^[\s:\-–—|,)]+/, "");
    after = "";
  }
  if (!name) return null;

  let weight = "";
  const at = after.match(/@\s*([^,;()]+)/);
  const unit = after.match(/(\d+(?:\.\d+)?\s*(?:lbs?|kgs?|pounds)\b|\d+\s*%(?:\s*(?:1rm|of 1rm))?|\bbodyweight\b|\bBW\b|\bRPE\s*\d+(?:\.\d)?)/i);
  if (at) {
    weight = at[1].trim();
    after = after.replace(at[0], "");
  } else if (unit) {
    weight = unit[1].trim();
    after = after.replace(unit[0], "");
  }
  const notes = after
    .replace(/^[\s:\-–—|,;)]+/, "")
    .replace(/^\(([^()]*)\)$/, "$1")
    .replace(/[\s,;(]+$/, "")
    .trim();

  const ex: Exercise = { id: uid(), name, sets: clampSets(m[1]), reps: m[2].trim() };
  if (weight) ex.weight = weight;
  if (notes) ex.notes = notes;
  return ex;
}

function normExercise(raw: any): Exercise | null {
  if (typeof raw === "string") {
    const t = raw.trim();
    if (!t) return null;
    return exerciseFromLine(t) ?? { id: uid(), name: t, sets: 1, reps: "" };
  }
  if (!raw || typeof raw !== "object") return null;
  const name = str(raw.name ?? raw.exercise ?? raw.title ?? raw.movement);
  if (!name) return null;
  let sets: unknown = raw.sets;
  let reps = str(raw.reps ?? raw.rep ?? raw.duration ?? raw.time ?? raw.distance);
  if (typeof sets === "string") {
    const m = sets.match(/(\d+)\s*[x×]\s*(.+)/i);
    if (m) {
      sets = m[1];
      if (!reps) reps = m[2].trim();
    }
  }
  const ex: Exercise = {
    id: typeof raw.id === "string" ? raw.id : uid(),
    name,
    sets: clampSets(sets),
    reps,
  };
  const how = raw.howTo ?? raw.how_to ?? raw.instructions ?? raw.steps ?? raw.description ?? raw.form;
  const howTo = (Array.isArray(how) ? how.map(str) : str(how).split(/\n+|(?<=\.)\s+(?=[A-Z])/))
    .map((t) => t.replace(/^\s*(?:\d+[.)]|[-*•])\s*/, "").trim())
    .filter(Boolean);
  if (howTo.length) ex.howTo = howTo;
  const weight = str(raw.weight ?? raw.load ?? raw.intensity);
  const notes = str(raw.notes ?? raw.note ?? raw.rest ?? raw.cue);
  if (weight) ex.weight = weight;
  if (notes) ex.notes = notes;
  return ex;
}

/** Accept arrays, or objects keyed by label ({"Week 1": {...}}). */
function toList(v: any, labelKey: string, bodyKey: string): any[] {
  if (Array.isArray(v)) return v;
  if (v && typeof v === "object") {
    return Object.entries(v).map(([k, body]) =>
      body && typeof body === "object" && !Array.isArray(body)
        ? { [labelKey]: k, ...(body as object) }
        : { [labelKey]: k, [bodyKey]: body }
    );
  }
  return [];
}

function normDay(raw: any, i: number): Day | null {
  if (!raw || typeof raw !== "object") return null;
  const list = Array.isArray(raw) ? raw : raw.exercises ?? raw.workout ?? raw.movements ?? [];
  const exercises = (Array.isArray(list) ? list : [])
    .map(normExercise)
    .filter((e): e is Exercise => !!e);
  if (!exercises.length) return null;
  let name = str(raw.name ?? raw.title ?? raw.day) || `Day ${i + 1}`;
  const extra = str(raw.focus ?? raw.theme);
  if (extra && !name.toLowerCase().includes(extra.toLowerCase())) name += ` – ${extra}`;
  return { id: typeof raw.id === "string" ? raw.id : uid(), name, exercises };
}

function normWeek(raw: any, i: number): Week | null {
  if (!raw || typeof raw !== "object") return null;
  let src = Array.isArray(raw) ? raw : raw.days ?? raw.workouts;
  if (!src) {
    // {"Week 1": {"Monday": [...], "Tuesday": [...]}}
    src = Object.fromEntries(
      Object.entries(raw).filter(([, v]) => v && typeof v === "object")
    );
  }
  const days = toList(src, "name", "exercises")
    .map(normDay)
    .filter((d): d is Day => !!d);
  if (!days.length) return null;
  const wk = raw.label ?? raw.name ?? raw.title ?? raw.week;
  const label = typeof wk === "number" ? `Week ${wk}` : str(wk) || `Week ${i + 1}`;
  return { id: typeof raw.id === "string" ? raw.id : uid(), label, days };
}

export function normProgram(raw: any): Program | null {
  if (!raw || typeof raw !== "object") return null;
  const weeks = toList(raw.weeks, "label", "days")
    .map(normWeek)
    .filter((w): w is Week => !!w);
  if (!weeks.length) return null;
  const p: Program = {
    id: uid(),
    name: str(raw.name ?? raw.title ?? raw.program) || "Imported plan",
    weeks,
    createdAt: new Date().toISOString(),
  };
  const focus = str(raw.focus ?? raw.goal);
  if (focus) p.focus = focus;
  return p;
}

function programsFromJson(j: any): Program[] {
  if (!j || typeof j !== "object") return [];
  const one = (raw: any) => {
    const p = normProgram(raw);
    return p ? [p] : [];
  };
  if (Array.isArray(j)) {
    if (!j.length) return [];
    if (j.every((x) => x?.weeks)) return j.flatMap(one);
    if (j.every((x) => x?.days || x?.workouts)) return one({ weeks: j });
    if (j.every((x) => x?.exercises)) return one({ weeks: [{ days: j }] });
    return one({ weeks: [{ days: [{ name: "Workout", exercises: j }] }] });
  }
  if (j.programs) return programsFromJson(j.programs);
  if (j.weeks) return one(j);
  for (const key of ["plan", "program", "workoutPlan", "workout_plan"]) {
    if (j[key] && typeof j[key] === "object") {
      const inner = programsFromJson(j[key]);
      if (inner.length) {
        if (j.name && inner.length === 1) inner[0].name = str(j.name);
        return inner;
      }
    }
  }
  if (j.days || j.workouts) return one({ ...j, weeks: [{ days: j.days ?? j.workouts }] });
  if (j.exercises) return one({ name: j.program, weeks: [{ days: [j] }] });
  return [];
}

function tryJson(text: string): any {
  const candidates: string[] = [];
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) candidates.push(fenced[1]);
  candidates.push(text);
  const start = text.search(/[{[]/);
  const end = Math.max(text.lastIndexOf("}"), text.lastIndexOf("]"));
  if (start >= 0 && end > start) candidates.push(text.slice(start, end + 1));
  for (const c of candidates) {
    for (const v of [c, c.replace(/[“”]/g, '"').replace(/[‘’]/g, "'")]) {
      try {
        return JSON.parse(v.trim());
      } catch {
        // next candidate
      }
    }
  }
  return undefined;
}

const WEEK_RE = /^weeks?\s*\d+/i;
const DAY_RE =
  /^(day\s*\d+|(mon|tues?|wed(nes)?|thu(rs?)?|fri|sat(ur)?|sun)(day)?)(?![a-z])/i;

function parseText(text: string): Program[] {
  let name = "";
  const weeks: Week[] = [];
  let week: Week | null = null;
  let day: Day | null = null;
  let table: Record<string, number> | null = null;

  const newWeek = (label: string) => {
    week = { id: uid(), label, days: [] };
    weeks.push(week);
    day = null;
  };
  const newDay = (n: string) => {
    if (!week) newWeek("Week 1");
    day = { id: uid(), name: n, exercises: [] };
    week!.days.push(day);
  };
  const add = (ex: Exercise) => {
    if (!day) newDay("Workout");
    day!.exercises.push(ex);
  };
  const strip = (s: string) => s.replace(/\*\*|__|`/g, "").trim();
  const label = (s: string) => s.replace(/[:\s]+$/, "").trim();

  for (const rawLine of text.split(/\r?\n/)) {
    const raw = rawLine.trim();
    if (!raw || /^([-*_=]\s*){3,}$/.test(raw)) continue;

    // Markdown tables
    if (raw.startsWith("|")) {
      const cells = raw.replace(/^\||\|$/g, "").split("|").map(strip);
      if (cells.every((c) => /^[\s:-]*$/.test(c))) continue;
      if (!table) {
        const map: Record<string, number> = {};
        cells.forEach((c, i) => {
          const h = c.toLowerCase();
          if (/sets?/.test(h) && /reps?/.test(h)) map.combo = i;
          else if (/exercise|movement|lift|name|workout/.test(h)) map.name ??= i;
          else if (/^sets?/.test(h)) map.sets = i;
          else if (/reps?|duration|time/.test(h)) map.reps ??= i;
          else if (/weight|load|intensity/.test(h)) map.weight = i;
          else if (/notes?|rest|cue|tempo/.test(h)) map.notes ??= i;
          else if (/^day/.test(h)) map.day = i;
        });
        if (map.name !== undefined) {
          table = map;
          continue;
        }
        table = {};
      }
      const t: Record<string, number> = table;
      if (t.name === undefined) {
        const ex = exerciseFromLine(cells.filter(Boolean).join(" "));
        if (ex) add(ex);
        continue;
      }
      const dayCell = t.day !== undefined ? cells[t.day] : "";
      if (dayCell && dayCell !== (day as Day | null)?.name) newDay(dayCell);
      const n = cells[t.name];
      if (!n) continue;
      const combo = t.combo !== undefined ? cells[t.combo] : "";
      const ex =
        normExercise({
          name: n,
          sets: combo || (t.sets !== undefined ? cells[t.sets] : 1),
          reps: t.reps !== undefined ? cells[t.reps] : "",
          weight: t.weight !== undefined ? cells[t.weight] : "",
          notes: t.notes !== undefined ? cells[t.notes] : "",
        });
      if (ex) add(ex);
      continue;
    }
    table = null;

    const isHeading = /^#{1,6}\s/.test(raw);
    const isBullet = /^([-*•]|\d+[.)])\s+/.test(raw);
    const isBold = /^(\*\*|__).+(\*\*|__):?$/.test(raw);
    const t = strip(raw.replace(/^#{1,6}\s*/, "").replace(/^(([-*•]|\d+[.)])\s+)+/, ""));
    if (!t) continue;

    if (WEEK_RE.test(t) && !SETS_REPS.test(t)) {
      newWeek(label(t));
      continue;
    }
    const ex = exerciseFromLine(t);
    if (DAY_RE.test(t) && !ex) {
      newDay(label(t));
      continue;
    }
    if (ex) {
      add(ex);
      continue;
    }
    const looksLikeTitle = isHeading || isBold || (/:$/.test(t) && !isBullet);
    if (looksLikeTitle) {
      if (!week && !day && !name) {
        name = label(t);
        continue;
      }
      // A heading is a workout name unless this week already uses Day/Monday style names.
      const w = week as Week | null;
      const named = w?.days.some((d) => DAY_RE.test(d.name));
      if (!named) newDay(label(t));
      continue;
    }
    // Plain bullet under a day, e.g. "- 20 min easy bike"
    if (isBullet && day) add({ id: uid(), name: t, sets: 1, reps: "" });
  }

  const p = normProgram({ name, weeks });
  return p ? [p] : [];
}

export function parsePlan(text: string): ParseResult {
  if (!text.trim()) return { programs: [], source: "none" };
  const j = tryJson(text);
  if (j !== undefined) {
    const programs = programsFromJson(j);
    if (programs.length) return { programs, source: "json" };
    if (j && typeof j === "object") return { programs: [], source: "none" };
  }
  const programs = parseText(text);
  return { programs, source: programs.length ? "text" : "none" };
}

/** Editable form of a program's weeks, without internal ids. */
export function weeksToJson(p: Program): string {
  return JSON.stringify(
    p.weeks.map((w) => ({
      label: w.label,
      days: w.days.map((d) => ({
        name: d.name,
        exercises: d.exercises.map(({ id: _id, ...rest }) => rest),
      })),
    })),
    null,
    2
  );
}

/** Parse edited weeks and keep ids by position so completed marks survive edits. */
export function weeksFromJson(text: string, old: Program): Week[] | null {
  let j: any;
  try {
    j = JSON.parse(text);
  } catch {
    return null;
  }
  const p = normProgram({ weeks: j });
  if (!p) return null;
  p.weeks.forEach((w, wi) => {
    const ow = old.weeks[wi];
    if (!ow) return;
    w.id = ow.id;
    w.days.forEach((d, di) => {
      const od = ow.days[di];
      if (!od) return;
      d.id = od.id;
      d.exercises.forEach((e, ei) => {
        if (od.exercises[ei]) e.id = od.exercises[ei].id;
      });
    });
  });
  return p.weeks;
}
