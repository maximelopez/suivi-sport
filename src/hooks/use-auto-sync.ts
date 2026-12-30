import { useEffect } from 'react';
import { AppState } from 'react-native';

import { sync } from '@/lib/sync';
import { useAccount } from '@/stores/account';
import { useSessions } from '@/stores/sessions';
import { useSettings } from '@/stores/settings';
import { useWeights } from '@/stores/weights';

const DELAY_AFTER_CHANGE = 2000;
const STORES = [useAccount, useSessions, useWeights, useSettings];

// Synchronise à l'ouverture, au retour dans l'app et peu après chaque modification
export function useAutoSync() {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const isReady = () => STORES.every((store) => store.persist.hasHydrated());

    // Attend que les données du téléphone soient chargées
    const syncWhenReady = () => {
      if (isReady()) sync();
    };
    const syncSoon = () => {
      clearTimeout(timer);
      timer = setTimeout(syncWhenReady, DELAY_AFTER_CHANGE);
    };

    syncWhenReady();
    const unsubscribes = [
      ...STORES.map((store) => store.persist.onFinishHydration(syncWhenReady)),
      useSessions.subscribe((state, previous) => {
        if (state.dirty !== previous.dirty && Object.keys(state.dirty).length > 0) syncSoon();
      }),
      useWeights.subscribe((state, previous) => {
        if (state.dirty !== previous.dirty && Object.keys(state.dirty).length > 0) syncSoon();
      }),
      useSettings.subscribe((state, previous) => {
        if (state.updatedAt !== previous.updatedAt) syncSoon();
      }),
    ];
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') syncWhenReady();
    });

    return () => {
      clearTimeout(timer);
      unsubscribes.forEach((unsubscribe) => unsubscribe());
      appState.remove();
    };
  }, []);
}
