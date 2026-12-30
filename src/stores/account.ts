import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { AppwriteError } from '@/lib/appwrite';

export type AccountUser = { id: string; email: string };

type SavedState = {
  user: AccountUser | null;
  // Code envoyé par e-mail, en attente de saisie. Gardé si l'app se ferme pendant qu'on lit ses mails.
  pendingLogin: { tokenId: string; email: string; sentAt: number } | null;
  // Compte auquel appartiennent les données de ce téléphone
  ownerId: string | null;
  // Connexion à un autre compte que celui des données du téléphone : on demande quoi faire
  conflictUser: AccountUser | null;
  // La connexion n'est plus valable, il faut recommencer
  isExpired: boolean;
  lastSyncAt: number | null;
  // Date de la dernière ligne reçue, par table
  pulledAt: Record<string, string>;
};

type AccountState = SavedState & {
  isSyncing: boolean;
  syncError: AppwriteError | null;
};

const INITIAL: SavedState = {
  user: null,
  pendingLogin: null,
  ownerId: null,
  conflictUser: null,
  isExpired: false,
  lastSyncAt: null,
  pulledAt: {},
};

export const useAccount = create<AccountState>()(
  persist((): AccountState => ({ ...INITIAL, isSyncing: false, syncError: null }), {
    name: 'account',
    storage: createJSONStorage(() => AsyncStorage),
    partialize: ({ isSyncing, syncError, ...saved }): SavedState => saved,
  })
);
