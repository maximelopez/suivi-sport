import { countDays, fromDateKey } from '@/lib/date';

const DAY_MS = 24 * 60 * 60 * 1000;

export type Point = { x: number; y: number };

// Place les pesées dans un cadre, selon leur vraie date et leur poids
export function getWeightPoints(
  weights: Record<string, number>,
  dates: string[],
  frame: { width: number; top: number; bottom: number },
  scale: { min: number; max: number }
): Point[] {
  const days = dates.map((date) => Math.round(fromDateKey(date).getTime() / DAY_MS));
  const totalDays = days[days.length - 1] - days[0] || 1;
  const range = scale.max - scale.min || 1;

  return dates.map((date, i) => ({
    x: ((days[i] - days[0]) / totalDays) * frame.width,
    y: frame.bottom - ((weights[date] - scale.min) / range) * (frame.bottom - frame.top),
  }));
}

export function toPath(points: Point[]): string {
  return points.map(({ x, y }, i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
}

export function getPathLength(points: Point[]): number {
  return points.reduce(
    (total, point, i) =>
      i === 0 ? 0 : total + Math.hypot(point.x - points[i - 1].x, point.y - points[i - 1].y),
    0
  );
}

export function formatWeight(kg: number): string {
  return kg.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

// "−0,6 kg", "+0,4 kg" ou "Stable"
export function formatWeightChange(change: number): string {
  const rounded = Math.round(change * 10) / 10;
  if (rounded === 0) return 'Stable';
  return `${rounded < 0 ? '−' : '+'}${formatWeight(Math.abs(rounded))} kg`;
}

// Évolution sur environ un mois : compare le dernier poids à celui noté le plus près de 30 jours avant
export function getRecentChange(weights: Record<string, number>): { change: number; days: number } | undefined {
  const dates = Object.keys(weights).sort();
  const last = dates.pop();
  if (!last || dates.length === 0) return undefined;

  const gap = (date: string) => Math.abs(countDays(date, last) - 30);
  const reference = dates.reduce((best, date) => (gap(date) < gap(best) ? date : best));
  return { change: weights[last] - weights[reference], days: countDays(reference, last) };
}
