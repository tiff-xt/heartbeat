/**
 * Exercise guides from free-exercise-db (https://github.com/yuhonas/free-exercise-db),
 * a public-domain (Unlicense) dataset. A trimmed copy lives in public/exercises.json
 * and is fetched the first time a guide is opened.
 */

export type Guide = {
  id: string;
  name: string;
  steps: string[];
  muscles: string[];
  equipment: string;
  level: string;
  images: number;
};

const IMAGE_BASE = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/";

export function guideImages(g: Guide): string[] {
  return Array.from({ length: Math.min(g.images, 2) }, (_, i) => `${IMAGE_BASE}${g.id}/${i}.jpg`);
}

let cache: Promise<Guide[]> | null = null;

export function loadGuides(): Promise<Guide[]> {
  if (!cache) {
    cache = fetch("/exercises.json")
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<Guide[]>;
      })
      .catch((e) => {
        cache = null; // allow a retry next time
        throw e;
      });
  }
  return cache;
}

/* ---------- name matching ---------- */

const ABBREVIATIONS: Record<string, string> = {
  db: "dumbbell",
  dbs: "dumbbell",
  bb: "barbell",
  kb: "kettlebell",
  rdl: "romanian deadlift",
  rdls: "romanian deadlift",
  sldl: "stiff legged deadlift",
  ohp: "overhead press",
  sl: "single leg",
  bss: "bulgarian split squat",
  "t-bar": "t bar",
};

const STOP = new Set([
  "the", "a", "an", "and", "with", "on", "of", "to", "each", "side", "per", "or",
  "your", "for", "in", "at", "x", "s",
]);

/** Common gym names that the dataset words differently. */
const ALIASES: [string, string][] = [
  ["single leg romanian deadlift", "Kettlebell_One-Legged_Deadlift"],
  ["lateral walk", "Monster_Walk"],
  ["band walk", "Monster_Walk"],
  ["monster walk", "Monster_Walk"],
  ["farmer carry", "Farmers_Walk"],
  ["farmer walk", "Farmers_Walk"],
  ["jump rope", "Rope_Jumping"],
  ["pec deck", "Butterfly"],
  ["assisted pull up", "Band_Assisted_Pull-Up"],
  ["dumbbell row", "One-Arm_Dumbbell_Row"],
  ["barbell row", "Bent_Over_Barbell_Row"],
  ["bent over row", "Bent_Over_Barbell_Row"],
  ["treadmill", "Walking_Treadmill"],
  ["bulgarian split squat", "Split_Squat_with_Dumbbells"],
  ["split squat", "Split_Squats"],
  ["hip thrust", "Barbell_Hip_Thrust"],
  ["glute bridge", "Barbell_Glute_Bridge"],
  ["frog pump", "Barbell_Glute_Bridge"],
  ["walking lunge", "Bodyweight_Walking_Lunge"],
  ["reverse lunge", "Dumbbell_Rear_Lunge"],
  ["lunge", "Dumbbell_Lunges"],
  ["incline walk", "Walking_Treadmill"],
  ["treadmill walk", "Walking_Treadmill"],
  ["walk", "Walking_Treadmill"],
  ["run", "Running_Treadmill"],
  ["jog", "Jogging_Treadmill"],
  ["bike", "Bicycling_Stationary"],
  ["cycling", "Bicycling_Stationary"],
  ["stair", "Stairmaster"],
  ["back squat", "Barbell_Squat"],
  ["squat", "Barbell_Squat"],
  ["hamstring curl", "Lying_Leg_Curls"],
  ["leg curl", "Lying_Leg_Curls"],
  ["hip abduction", "Thigh_Abductor"],
  ["abductor", "Thigh_Abductor"],
  ["hip adduction", "Thigh_Adductor"],
  ["face pull", "Face_Pull"],
  ["hammer curl", "Hammer_Curls"],
  ["bicep curl", "Dumbbell_Bicep_Curl"],
  ["biceps curl", "Dumbbell_Bicep_Curl"],
  ["curl", "Dumbbell_Bicep_Curl"],
  ["step up", "Dumbbell_Step_Ups"],
  ["overhead press", "Standing_Military_Press"],
  ["shoulder press", "Dumbbell_Shoulder_Press"],
  ["lateral raise", "Side_Lateral_Raise"],
  ["rear delt fly", "Reverse_Flyes"],
  ["pull up", "Pullups"],
  ["chin up", "Chin-Up"],
  ["push up", "Pushups"],
  ["box jump", "Front_Box_Jump"],
  ["skull crusher", "EZ-Bar_Skullcrusher"],
  ["tricep pushdown", "Triceps_Pushdown"],
  ["triceps pushdown", "Triceps_Pushdown"],
  ["tricep kickback", "Tricep_Dumbbell_Kickback"],
  ["chest supported row", "Dumbbell_Incline_Row"],
  ["kettlebell swing", "One-Arm_Kettlebell_Swings"],
  ["cable kickback", "One-Legged_Cable_Kickback"],
  ["glute kickback", "Glute_Kickback"],
  ["donkey kick", "Glute_Kickback"],
  ["lat pulldown", "Wide-Grip_Lat_Pulldown"],
  ["cable row", "Seated_Cable_Rows"],
  ["bench press", "Barbell_Bench_Press_-_Medium_Grip"],
  ["deadlift", "Barbell_Deadlift"],
  ["calf raise", "Standing_Calf_Raises"],
  ["chest fly", "Dumbbell_Flyes"],
  ["plank", "Plank"],
];

function singular(t: string): string {
  if (t.length > 4 && t.endsWith("ies")) return t.slice(0, -3) + "y";
  if (t.length > 3 && t.endsWith("es") && /(ss|sh|ch|x)es$/.test(t)) return t.slice(0, -2);
  if (t.length > 2 && t.endsWith("s") && !t.endsWith("ss")) return t.slice(0, -1);
  return t;
}

/** "DB Bulgarian Split-Squats (each leg)" -> "dumbbell bulgarian split squat leg" */
export function normalize(name: string): string {
  const words = name
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/[–—]/g, " ")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/(\w)-(\w)/g, "$1 $2")
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((w) => (ABBREVIATIONS[w] ?? w).split(" "));
  return words
    .map(singular)
    .map((w) => (w === "pullup" ? "pull up" : w === "pushup" ? "push up" : w === "situp" ? "sit up" : w))
    .join(" ")
    .split(" ")
    .filter((w) => w && !STOP.has(w))
    .join(" ");
}

type Indexed = { g: Guide; tokens: Set<string> };
const indexCache = new WeakMap<Guide[], Indexed[]>();

function index(guides: Guide[]): Indexed[] {
  let idx = indexCache.get(guides);
  if (!idx) {
    idx = guides.map((g) => ({ g, tokens: new Set(normalize(g.name).split(" ")) }));
    indexCache.set(guides, idx);
  }
  return idx;
}

function score(query: string[], entry: Set<string>): number {
  if (!query.length) return 0;
  let hit = 0;
  for (const t of query) if (entry.has(t)) hit++;
  if (!hit) return 0;
  // mostly "how much of what you typed is in the name", a bit of "how little extra"
  return (hit / query.length) * 0.75 + (hit / entry.size) * 0.25;
}

/** Best library guide for a plan exercise name, or null when nothing fits well. */
export function matchGuide(name: string, guides: Guide[]): Guide | null {
  const norm = normalize(name);
  if (!norm) return null;
  const q = norm.split(" ");
  const byId = (id: string) => guides.find((g) => g.id === id) ?? null;

  // A well-known name exactly ("Deadlift", "Push-ups"): use the classic version.
  const exact = ALIASES.find(([phrase]) => phrase === norm);
  if (exact && byId(exact[1])) return byId(exact[1]);

  let best: Indexed | null = null;
  let bestScore = 0;
  for (const e of index(guides)) {
    const s = score(q, e.tokens);
    if (s > bestScore || (s === bestScore && best && e.g.name.length < best.g.name.length)) {
      best = e;
      bestScore = s;
    }
  }
  // Every word matched: trust the fuzzy match (e.g. "Romanian deadlift").
  if (best && bestScore >= 0.75 + 0.25 * 0.5) return best.g;

  // Otherwise look for a known gym phrase inside the name, most specific first.
  const padded = ` ${norm} `;
  for (const [phrase, id] of ALIASES) {
    if (padded.includes(` ${phrase} `)) {
      const g = byId(id);
      if (g) return g;
    }
  }
  return best && bestScore >= 0.6 ? best.g : null;
}

/** Search for the "change guide" box. */
export function searchGuides(query: string, guides: Guide[], limit = 8): Guide[] {
  const norm = normalize(query);
  if (!norm) return [];
  const q = norm.split(" ");
  const raw = query.trim().toLowerCase();
  return index(guides)
    .map((e) => {
      // Whole words count fully; words still being typed count when a name word starts with them.
      let hit = 0;
      for (const t of q) {
        if (e.tokens.has(t)) hit += 1;
        else if (t.length >= 2 && [...e.tokens].some((w) => w.startsWith(t))) hit += 0.8;
      }
      let s = hit ? (hit / q.length) * 0.75 + (Math.min(hit, e.tokens.size) / e.tokens.size) * 0.25 : 0;
      if (e.g.name.toLowerCase().startsWith(raw)) s += 0.3;
      return { g: e.g, s };
    })
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.g.name.length - b.g.name.length)
    .slice(0, limit)
    .map((x) => x.g);
}

/** Key used to remember a hand-picked guide for every exercise with this name. */
export function guideKey(name: string): string {
  return normalize(name) || name.trim().toLowerCase();
}
