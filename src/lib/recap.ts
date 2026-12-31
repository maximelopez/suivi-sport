import { addDays, countDays, fromDateKey, getWeek, toDateKey } from '@/lib/date';
import { isWeekSuccessful } from '@/lib/streak';
import type { SessionStatus } from '@/stores/sessions';

type RecapData = {
  sessions: Record<string, SessionStatus>;
  workoutIds: Record<string, string>;
  weights: Record<string, number>;
  weeklyGoal: number;
  goalHistory: Record<string, number>;
  today: string;
};

export type MonthRecap = {
  count: number;
  // Écart avec le mois d'avant. Absent si le mois n'est pas fini ou si l'app n'était pas encore utilisée.
  difference?: number;
  // Semaines terminées dans le mois, et celles où l'objectif a été atteint
  weeks: { successful: number; total: number };
  average: number;
  // Séances personnalisées, de la plus faite à la moins faite
  workouts: { id: string; count: number }[];
  // Séances faites sans en choisir une
  otherCount: number;
  // Évolution du poids, avec les pesées à dessiner
  weight?: { from: number; to: number; change: number; dates: string[] };
};

export function getMonthRecap(month: string, data: RecapData): MonthRecap {
  const { sessions, workoutIds, weights, weeklyGoal, goalHistory, today } = data;
  const start = `${month}-01`;
  const end = getMonthEnd(month);
  const isOver = end < today;

  const allDone = Object.keys(sessions)
    .filter((date) => sessions[date] === 'done')
    .sort();
  const done = allDone.filter((date) => date.startsWith(month));
  const firstDone = allDone[0];

  const previousMonth = getPreviousMonth(month);
  const previousCount = allDone.filter((date) => date.startsWith(previousMonth)).length;
  const hasPrevious = firstDone !== undefined && firstDone < start;

  // Les semaines d'avant la première séance ne comptent pas
  let successful = 0;
  let total = 0;
  for (let sunday = getWeek(start)[6]; sunday <= end && sunday < today; sunday = addDays(sunday, 7)) {
    if (!firstDone || sunday < firstDone) continue;
    const monday = getWeek(sunday)[0];
    const isSuccessful = isWeekSuccessful(monday, sessions, goalHistory, weeklyGoal);
    // Semaine commencée en cours de route : elle compte si elle est réussie, mais ne pénalise pas
    if (monday < firstDone && !isSuccessful) continue;
    total += 1;
    if (isSuccessful) successful += 1;
  }

  const averageStart = firstDone > start ? firstDone : start;
  const averageEnd = isOver ? end : today;
  const averageWeeks = Math.max(1, (countDays(averageStart, averageEnd) + 1) / 7);

  const counts: Record<string, number> = {};
  for (const date of done) {
    const id = workoutIds[date];
    if (id) counts[id] = (counts[id] ?? 0) + 1;
  }
  const workouts = Object.entries(counts)
    .map(([id, count]) => ({ id, count }))
    .sort((a, b) => b.count - a.count || (a.id < b.id ? -1 : 1));

  return {
    count: done.length,
    difference: isOver && hasPrevious ? done.length - previousCount : undefined,
    weeks: { successful, total },
    average: done.length / averageWeeks,
    workouts,
    otherCount: done.length - workouts.reduce((sum, workout) => sum + workout.count, 0),
    weight: getWeightEvolution(month, weights),
  };
}

// Du dernier poids noté avant le mois (s'il date de moins de 31 jours) au dernier du mois
function getWeightEvolution(month: string, weights: Record<string, number>): MonthRecap['weight'] {
  const start = `${month}-01`;
  const all = Object.keys(weights).sort();
  const inMonth = all.filter((date) => date.startsWith(month));
  const before = all.filter((date) => date < start && date >= addDays(start, -31)).at(-1);
  const dates = before ? [before, ...inMonth] : inMonth;
  if (inMonth.length === 0 || dates.length < 2) return undefined;

  const from = weights[dates[0]];
  const to = weights[dates[dates.length - 1]];
  return { from, to, change: to - from, dates };
}

export function getPreviousMonth(month: string): string {
  return addDays(`${month}-01`, -1).slice(0, 7);
}

function getMonthEnd(month: string): string {
  const date = fromDateKey(`${month}-01`);
  return toDateKey(new Date(date.getFullYear(), date.getMonth() + 1, 0));
}

export function getMonthName(month: string): string {
  return fromDateKey(`${month}-01`).toLocaleDateString('fr-FR', { month: 'long' });
}

// "Ton bilan de décembre", "Ton bilan d'avril"
export function formatRecapTitle(month: string): string {
  const name = getMonthName(month);
  return `Ton bilan ${/^[aeiou]/.test(name) ? "d'" : 'de '}${name}`;
}
