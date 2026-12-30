import { ID } from 'react-native-appwrite';

import { account } from '@/lib/appwrite';
import { sync } from '@/lib/sync';
import { useAccount, type AccountUser } from '@/stores/account';
import { useSessions } from '@/stores/sessions';
import { useSettings } from '@/stores/settings';
import { useWeights } from '@/stores/weights';
import { useWorkouts } from '@/stores/workouts';

// Envoie un code par e-mail. Crée le compte si l'adresse est nouvelle.
export async function sendCode(email: string) {
  // Une ancienne connexion encore ouverte empêcherait la nouvelle
  await account.deleteSession({ sessionId: 'current' }).catch(() => {});
  const token = await account.createEmailToken({ userId: ID.unique(), email });
  useAccount.setState({ pendingLogin: { tokenId: token.$id, email, sentAt: Date.now() } });
}

export async function confirmCode(code: string) {
  const { pendingLogin, ownerId } = useAccount.getState();
  if (!pendingLogin) return;

  await account.createSession({ tokenId: pendingLogin.tokenId, secret: code });
  const { $id, email } = await account.get();
  const user = { id: $id, email };

  const hasData =
    Object.keys(useSessions.getState().sessions).length > 0 ||
    Object.keys(useWeights.getState().weights).length > 0 ||
    Object.keys(useWorkouts.getState().workouts).length > 0;
  if (ownerId && ownerId !== user.id && hasData) {
    useAccount.setState({ conflictUser: user, pendingLogin: null });
  } else {
    signIn(user);
  }
}

function signIn(user: AccountUser) {
  // On compare tout avec le serveur, puis on envoie ce qui lui manque
  useSessions.getState().markAllUnsent();
  useWeights.getState().markAllUnsent();
  useAccount.setState({
    user,
    ownerId: user.id,
    pendingLogin: null,
    conflictUser: null,
    isExpired: false,
    pulledAt: {},
    lastSyncAt: null,
    syncError: null,
  });
  sync();
}

// Remplace les données du téléphone par celles du nouveau compte
export function replaceData() {
  const { conflictUser } = useAccount.getState();
  if (!conflictUser) return;
  useSessions.getState().clear();
  useWeights.getState().clear();
  useSettings.getState().clear();
  useWorkouts.getState().clear();
  signIn(conflictUser);
}

export async function signOut() {
  // Les données restent sur le téléphone
  useAccount.setState({
    user: null,
    conflictUser: null,
    pendingLogin: null,
    isExpired: false,
    syncError: null,
  });
  await account.deleteSession({ sessionId: 'current' }).catch(() => {});
}
