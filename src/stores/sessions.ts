import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { EMPTY_TRACKING, markSent, mergeRemote, touch, touchAll, type Change, type Tracking } from '@/lib/tracking';

export type SessionStatus = 'planned' | 'done';

// Une date telle qu'elle est synchronisée
export type SessionEntry = { status: SessionStatus; workoutId: string | null };

type SessionsState = Tracking & {
  sessions: Record<string, SessionStatus>;
  // La séance choisie pour chaque date (voir le store workouts). Facultatif.
  workoutIds: Record<string, string>;
  setSession: (date: string, status: SessionStatus) => void;
  setWorkout: (date: string, workoutId: string | null) => void;
  removeSession: (date: string) => void;
  // Utilisé par la synchronisation
  mergeRemote: (changes: Change<SessionEntry>[]) => void;
  markSent: (date: string, updatedAt: string) => void;
  markAllUnsent: () => void;
  clear: () => void;
};

export const useSessions = create<SessionsState>()(
  persist(
    (set) => ({
      sessions: {},
      workoutIds: {},
      ...EMPTY_TRACKING,
      setSession: (date, status) =>
        set((state) => ({
          sessions: { ...state.sessions, [date]: status },
          ...touch(state, date),
        })),
      setWorkout: (date, workoutId) =>
        set((state) => ({
          workoutIds: workoutId ? { ...state.workoutIds, [date]: workoutId } : omit(state.workoutIds, date),
          ...touch(state, date),
        })),
      removeSession: (date) =>
        set((state) => ({
          sessions: omit(state.sessions, date),
          workoutIds: omit(state.workoutIds, date),
          ...touch(state, date),
        })),
      mergeRemote: (changes) =>
        set((state) => {
          const { values, updatedAt, dirty } = mergeRemote(getEntries(state), state, changes);
          const sessions: SessionsState['sessions'] = {};
          const workoutIds: SessionsState['workoutIds'] = {};
          for (const [date, { status, workoutId }] of Object.entries(values)) {
            sessions[date] = status;
            if (workoutId) workoutIds[date] = workoutId;
          }
          return { sessions, workoutIds, updatedAt, dirty };
        }),
      markSent: (date, updatedAt) => set((state) => markSent(state, date, updatedAt)),
      markAllUnsent: () => set((state) => touchAll(state.sessions, state)),
      clear: () => set({ sessions: {}, workoutIds: {}, ...EMPTY_TRACKING }),
    }),
    {
      name: 'sessions',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export function getEntries({
  sessions,
  workoutIds,
}: Pick<SessionsState, 'sessions' | 'workoutIds'>): Record<string, SessionEntry> {
  return Object.fromEntries(
    Object.entries(sessions).map(([date, status]) => [date, { status, workoutId: workoutIds[date] ?? null }])
  );
}

function omit<T>(values: Record<string, T>, key: string): Record<string, T> {
  const rest = { ...values };
  delete rest[key];
  return rest;
}
