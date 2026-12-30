import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { EMPTY_TRACKING, markSent, mergeRemote, touch, touchAll, type Change, type Tracking } from '@/lib/tracking';

type WeightsState = Tracking & {
  weights: Record<string, number>;
  setWeight: (date: string, kg: number) => void;
  removeWeight: (date: string) => void;
  // Utilisé par la synchronisation
  mergeRemote: (changes: Change<number>[]) => void;
  markSent: (date: string, updatedAt: string) => void;
  markAllUnsent: () => void;
  clear: () => void;
};

export const useWeights = create<WeightsState>()(
  persist(
    (set) => ({
      weights: {},
      ...EMPTY_TRACKING,
      setWeight: (date, kg) =>
        set((state) => ({
          weights: { ...state.weights, [date]: kg },
          ...touch(state, date),
        })),
      removeWeight: (date) =>
        set((state) => {
          const weights = { ...state.weights };
          delete weights[date];
          return { weights, ...touch(state, date) };
        }),
      mergeRemote: (changes) =>
        set((state) => {
          const { values, updatedAt, dirty } = mergeRemote(state.weights, state, changes);
          return { weights: values, updatedAt, dirty };
        }),
      markSent: (date, updatedAt) => set((state) => markSent(state, date, updatedAt)),
      markAllUnsent: () => set((state) => touchAll(state.weights, state)),
      clear: () => set({ weights: {}, ...EMPTY_TRACKING }),
    }),
    {
      name: 'weights',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
