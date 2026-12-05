import { normProgram } from "./importer";
import { Program } from "./types";

const lower = {
  name: "Monday – Lower body",
  exercises: [
    { name: "Barbell hip thrust", sets: 4, reps: "8-10", weight: "135 lb", notes: "Pause at the top" },
    { name: "Romanian deadlift", sets: 3, reps: "10", weight: "95 lb" },
    { name: "Walking lunges", sets: 3, reps: "12 each side" },
    { name: "Incline walk", sets: 1, reps: "10 min" },
  ],
};
const upper = {
  name: "Wednesday – Upper body",
  exercises: [
    { name: "Lat pulldown", sets: 3, reps: "10-12" },
    { name: "Dumbbell shoulder press", sets: 3, reps: "10", weight: "20 lb" },
    { name: "Seated cable row", sets: 3, reps: "12" },
    { name: "Plank", sets: 3, reps: "45 sec" },
  ],
};
const full = {
  name: "Friday – Full body",
  exercises: [
    { name: "Goblet squat", sets: 3, reps: "12", weight: "35 lb" },
    { name: "Push-ups", sets: 3, reps: "AMRAP" },
    { name: "Glute bridge", sets: 3, reps: "15" },
    { name: "Bike intervals", sets: 1, reps: "15 min" },
  ],
};

export function sampleProgram(): Program {
  return normProgram({
    name: "Sample: Glute & Strength",
    focus: "Strength",
    weeks: [1, 2, 3, 4].map((n) => ({ label: `Week ${n}`, days: [lower, upper, full] })),
  })!;
}
