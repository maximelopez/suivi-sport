import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type SettingsState = {
  weeklyGoal: number;
  setWeeklyGoal: (goal: number) => void;
};

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      weeklyGoal: 3,
      setWeeklyGoal: (goal) => set({ weeklyGoal: Math.min(7, Math.max(1, goal)) }),
    }),
    {
      name: 'settings',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
