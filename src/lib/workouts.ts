import type { Workout, Workouts } from '@/stores/workouts';

// Les séances proposées, dans l'ordre de création
export function getActiveIds(workouts: Workouts): string[] {
  return Object.keys(workouts)
    .filter((id) => !workouts[id].isDeleted)
    .sort();
}

// "Séance 4" s'il y en a déjà trois
export function getNextName(workouts: Workouts): string {
  const ids = getActiveIds(workouts);
  const names = ids.map((id) => workouts[id].name);
  let number = ids.length + 1;
  while (names.includes(`Séance ${number}`)) number++;
  return `Séance ${number}`;
}

// "Séance 1 · Pecs, triceps", sur une ligne
export function describeWorkout({ name, content }: Workout): string {
  const text = content
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join(', ');
  return text ? `${name} · ${text}` : name;
}

// Pour chaque séance, la version la plus récente gagne
export function mergeWorkouts(local: Workouts, remote: Workouts): Workouts {
  const merged = { ...local };
  for (const [id, workout] of Object.entries(remote)) {
    if (!merged[id] || Date.parse(workout.updatedAt) > Date.parse(merged[id].updatedAt)) merged[id] = workout;
  }
  return merged;
}

// Vrai si une séance de `a` est absente de `b`, ou plus ancienne dans `b`
export function hasNewer(a: Workouts, b: Workouts): boolean {
  return Object.keys(a).some((id) => !b[id] || Date.parse(a[id].updatedAt) > Date.parse(b[id].updatedAt));
}
