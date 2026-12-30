import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { getWeek, toDateKey } from '@/lib/date';

// Clé qui vaut pour toutes les semaines avant le premier changement d'objectif
const BEFORE_FIRST_CHANGE = '0000-01-01';

type SettingsState = {
  weeklyGoal: number;
  // Objectif choisi à partir de chaque semaine (clé : le lundi), pour ne pas rejuger les semaines passées
  goalHistory: Record<string, number>;
  // Date de la dernière modification sur ce téléphone, pour la synchronisation
  updatedAt: string | null;
  setWeeklyGoal: (goal: number) => void;
  replace: (settings: SyncedSettings) => void;
  clear: () => void;
};

export type SyncedSettings = { weeklyGoal: number; goalHistory: Record<string, number>; updatedAt: string };

const DEFAULTS = { weeklyGoal: 3, goalHistory: {}, updatedAt: null };

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULTS,
      setWeeklyGoal: (goal) =>
        set((state) => {
          const weeklyGoal = Math.min(7, Math.max(1, goal));
          const monday = getWeek(toDateKey())[0];
          return {
            weeklyGoal,
            updatedAt: new Date().toISOString(),
            goalHistory: {
              [BEFORE_FIRST_CHANGE]: state.weeklyGoal,
              ...state.goalHistory,
              [monday]: weeklyGoal,
            },
          };
        }),
      replace: (settings) => set(settings),
      clear: () => set(DEFAULTS),
    }),
    {
      name: 'settings',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
