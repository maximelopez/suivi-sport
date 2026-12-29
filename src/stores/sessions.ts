import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type SessionStatus = 'planned' | 'done';

type SessionsState = {
  sessions: Record<string, SessionStatus>;
  setSession: (date: string, status: SessionStatus) => void;
  removeSession: (date: string) => void;
};

export const useSessions = create<SessionsState>()(
  persist(
    (set) => ({
      sessions: {},
      setSession: (date, status) =>
        set((state) => ({
          sessions: { ...state.sessions, [date]: status },
        })),
      removeSession: (date) =>
        set((state) => {
          const sessions = { ...state.sessions };
          delete sessions[date];
          return { sessions };
        }),
    }),
    {
      name: 'sessions',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);