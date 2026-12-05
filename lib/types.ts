export type Tab = "today" | "plans" | "history" | "import" | "me";

export type Exercise = {
  id: string;
  name: string;
  sets: number;
  reps: string;
  weight?: string;
  notes?: string;
  /** How-to steps that came with the plan (e.g. from ChatGPT). */
  howTo?: string[];
};

export type Day = { id: string; name: string; exercises: Exercise[] };
export type Week = { id: string; label: string; days: Day[] };

/** A saved plan: one training block with a focus and one or more weeks. */
export type Program = {
  id: string;
  name: string;
  focus?: string;
  weeks: Week[];
  createdAt: string;
};

/** The workout currently being checked off. */
export type Session = {
  programId: string;
  weekId: string;
  dayId: string;
  startedAt: string;
  /** exercise id -> number of sets ticked */
  done: Record<string, number>;
  notes: string;
};

export type HistoryEntry = {
  id: string;
  date: string;
  programId: string;
  weekId: string;
  dayId: string;
  programName: string;
  focus?: string;
  weekLabel: string;
  dayName: string;
  minutes: number;
  notes?: string;
  exercises: {
    name: string;
    sets: number;
    reps: string;
    weight?: string;
    setsDone: number;
  }[];
};

export type Profile = {
  name: string;
  sex: string;
  age: string;
  height: string;
  weight: string;
  goal: string;
  notes: string;
};

export type WeighIn = { date: string; weight: string };

export type AppData = {
  version: 1;
  programs: Program[];
  activeProgramId?: string;
  /** program id -> selected week id */
  weekByProgram: Record<string, string>;
  session?: Session;
  history: HistoryEntry[];
  profile: Profile;
  weighIns: WeighIn[];
  /** Exercise name key -> library guide id picked by hand ("none" hides the guide). */
  guides: Record<string, string>;
};

export type Update = (fn: (d: AppData) => AppData) => void;

export const emptyProfile: Profile = {
  name: "",
  sex: "",
  age: "",
  height: "",
  weight: "",
  goal: "",
  notes: "",
};

export const emptyData: AppData = {
  version: 1,
  programs: [],
  weekByProgram: {},
  history: [],
  profile: emptyProfile,
  weighIns: [],
  guides: {},
};
