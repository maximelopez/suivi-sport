import { fromDateKey, toDateKey } from '@/lib/date';
import type { SessionStatus } from '@/stores/sessions';

const DAY_MS = 24 * 60 * 60 * 1000;

export type YearMonth = {
  // Clé du mois, comme "2026-12"
  key: string;
  // Colonne du 1er du mois, 0 pour lundi
  offset: number;
  // Pour chaque jour du mois : séance faite ou non
  days: boolean[];
  count: number;
};

export function getYearMonths(sessions: Record<string, SessionStatus>, year: number): YearMonth[] {
  return Array.from({ length: 12 }, (_, month) => {
    const key = toDateKey(new Date(year, month, 1)).slice(0, 7);
    const length = new Date(year, month + 1, 0).getDate();
    const days = Array.from(
      { length },
      (_, i) => sessions[`${key}-${String(i + 1).padStart(2, '0')}`] === 'done'
    );
    return {
      key,
      offset: (new Date(year, month, 1).getDay() + 6) % 7,
      days,
      count: days.filter(Boolean).length,
    };
  });
}

// Moyenne par semaine, depuis la première séance de l'année : les semaines d'avant l'app ne comptent pas
export function getWeeklyAverage(sessions: Record<string, SessionStatus>, year: number, today: string): number {
  const done = Object.keys(sessions)
    .filter((date) => sessions[date] === 'done' && date.startsWith(`${year}-`))
    .sort();
  if (done.length === 0) return 0;

  const lastDay = `${year}-12-31` < today ? `${year}-12-31` : today;
  const days = Math.round((fromDateKey(lastDay).getTime() - fromDateKey(done[0]).getTime()) / DAY_MS) + 1;
  return done.length / Math.max(1, days / 7);
}
