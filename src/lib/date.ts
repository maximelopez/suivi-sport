// Transforme une date en clé "2026-12-29", à l'heure locale
export function toDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Transforme "2026-12-29" en "mardi 29 décembre"
export function formatDate(dateKey: string): string {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

// Transforme "2026-12" en "décembre 2026"
export function formatMonth(monthKey: string): string {
  const [year, month] = monthKey.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric',
  });
}

// Transforme "2026-12-29" en objet Date
export function fromDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day);
}

// Transforme "2026-12-29" en "29 déc."
export function formatShortDate(dateKey: string): string {
  return fromDateKey(dateKey).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

// Transforme "2026-12-29" en "mardi"
export function formatWeekday(dateKey: string): string {
  return fromDateKey(dateKey).toLocaleDateString('fr-FR', { weekday: 'long' });
}

// Décale une date d'un nombre de jours
export function addDays(dateKey: string, days: number): string {
  const date = fromDateKey(dateKey);
  return toDateKey(new Date(date.getFullYear(), date.getMonth(), date.getDate() + days));
}

// Nombre de jours entre deux dates
export function countDays(from: string, to: string): number {
  return Math.round((fromDateKey(to).getTime() - fromDateKey(from).getTime()) / (24 * 60 * 60 * 1000));
}

// Met la première lettre en majuscule
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Les 7 jours de la semaine qui contient cette date, du lundi au dimanche
export function getWeek(dateKey: string): string[] {
  const daysSinceMonday = (fromDateKey(dateKey).getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => addDays(dateKey, i - daysSinceMonday));
}
