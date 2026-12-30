import type { SessionStatus } from '@/stores/sessions';

export type DisplayStatus = SessionStatus | 'missed';

export const STATUS_LABELS: Record<DisplayStatus, string> = {
  done: 'Séance faite',
  planned: 'Séance prévue',
  missed: 'Séance manquée',
};

// Une séance prévue dont la date est passée s'affiche comme « manquée »
export function getDisplayStatus(
  date: string,
  status: SessionStatus | undefined,
  today: string
): DisplayStatus | undefined {
  return status === 'planned' && date < today ? 'missed' : status;
}
