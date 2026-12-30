import type { SessionStatus } from '@/stores/sessions';

export type DisplayStatus = SessionStatus | 'missed';

// Une séance prévue dont la date est passée s'affiche comme « manquée »
export function getDisplayStatus(
  date: string,
  status: SessionStatus | undefined,
  today: string
): DisplayStatus | undefined {
  return status === 'planned' && date < today ? 'missed' : status;
}
