import { addDays, getWeek } from '@/lib/date';
import type { SessionStatus } from '@/stores/sessions';

// L'objectif en vigueur pendant une semaine donnée
function getGoal(monday: string, goalHistory: Record<string, number>, currentGoal: number): number {
  const lastChange = Object.keys(goalHistory)
    .filter((date) => date <= monday)
    .sort()
    .at(-1);
  return lastChange ? goalHistory[lastChange] : currentGoal;
}

export function isWeekSuccessful(
  monday: string,
  sessions: Record<string, SessionStatus>,
  goalHistory: Record<string, number>,
  currentGoal: number
): boolean {
  const count = getWeek(monday).filter((date) => sessions[date] === 'done').length;
  return count >= getGoal(monday, goalHistory, currentGoal);
}

// Nombre de semaines d'affilée où l'objectif a été atteint.
// La semaine en cours compte dès qu'elle est réussie, mais ne casse pas la série tant qu'elle n'est pas finie.
export function getWeekStreak(
  sessions: Record<string, SessionStatus>,
  goalHistory: Record<string, number>,
  currentGoal: number,
  today: string
): number {
  const isSuccessful = (monday: string) => isWeekSuccessful(monday, sessions, goalHistory, currentGoal);

  const currentMonday = getWeek(today)[0];
  let streak = isSuccessful(currentMonday) ? 1 : 0;
  let monday = addDays(currentMonday, -7);

  while (isSuccessful(monday)) {
    streak += 1;
    monday = addDays(monday, -7);
  }
  return streak;
}
