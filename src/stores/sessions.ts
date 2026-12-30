import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { EMPTY_TRACKING, markSent, mergeRemote, touch, touchAll, type Change, type Tracking } from '@/lib/tracking';

export type SessionStatus = 'planned' | 'done';

type SessionsState = Tracking & {
  sessions: Record<string, SessionStatus>;
  setSession: (date: string, status: SessionStatus) => void;
  removeSession: (date: string) => void;
  // Utilisé par la synchronisation
  mergeRemote: (changes: Change<SessionStatus>[]) => void;
  markSent: (date: string, updatedAt: string) => void;
  markAllUnsent: () => void;
  clear: () => void;
};

export const useSessions = create<SessionsState>()(
  persist(
    (set) => ({
      sessions: {},
      ...EMPTY_TRACKING,
      setSession: (date, status) =>
        set((state) => ({
          sessions: { ...state.sessions, [date]: status },
          ...touch(state, date),
        })),
      removeSession: (date) =>
        set((state) => {
          const sessions = { ...state.sessions };
          delete sessions[date];
          return { sessions, ...touch(state, date) };
        }),
      mergeRemote: (changes) =>
        set((state) => {
          const { values, updatedAt, dirty } = mergeRemote(state.sessions, state, changes);
          return { sessions: values, updatedAt, dirty };
        }),
      markSent: (date, updatedAt) => set((state) => markSent(state, date, updatedAt)),
      markAllUnsent: () => set((state) => touchAll(state.sessions, state)),
      clear: () => set({ sessions: {}, ...EMPTY_TRACKING }),
    }),
    {
      name: 'sessions',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
