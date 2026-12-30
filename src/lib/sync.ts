import { Permission, Query, Role, type Models } from 'react-native-appwrite';

import { account, DATABASE_ID, getErrorKind, SESSIONS_TABLE, tables, WEIGHTS_TABLE } from '@/lib/appwrite';
import { getChanges, type Change } from '@/lib/tracking';
import { useAccount } from '@/stores/account';
import { useSessions, type SessionStatus } from '@/stores/sessions';
import { useSettings, type SyncedSettings } from '@/stores/settings';
import { useWeights } from '@/stores/weights';

const PAGE_SIZE = 100;
const DELETED = 'deleted';

type SessionRow = Models.Row & { date: string; status: SessionStatus | typeof DELETED; updatedAt: string };
type WeightRow = Models.Row & { date: string; kg: number | null; updatedAt: string };

let currentSync: Promise<void> | null = null;
let syncAgain = false;

// Le compte a changé ou s'est déconnecté pendant la synchronisation : on s'arrête là
class AccountChanged extends Error {}

function checkUser(userId: string) {
  if (useAccount.getState().user?.id !== userId) throw new AccountChanged();
}

// Synchronise le téléphone et Appwrite. Une seule synchronisation à la fois.
export function sync(): Promise<void> {
  if (!useAccount.getState().user) return Promise.resolve();
  if (currentSync) {
    syncAgain = true;
    return currentSync;
  }
  currentSync = runSync().finally(() => {
    currentSync = null;
    if (syncAgain) {
      syncAgain = false;
      sync();
    }
  });
  return currentSync;
}

async function runSync() {
  const userId = useAccount.getState().user!.id;
  useAccount.setState({ isSyncing: true, syncError: null });
  try {
    await syncSettings(userId);
    // D'abord recevoir, puis envoyer : une version plus récente en ligne n'est jamais écrasée
    await pullSessions(userId);
    await pullWeights(userId);
    await pushSessions(userId);
    await pushWeights(userId);
    useAccount.setState({ lastSyncAt: Date.now() });
  } catch (error) {
    if (error instanceof AccountChanged) return;
    const kind = getErrorKind(error);
    if (kind === 'session') useAccount.setState({ user: null, isExpired: true });
    else useAccount.setState({ syncError: kind });
  } finally {
    useAccount.setState({ isSyncing: false });
  }
}

// L'objectif est rangé dans les préférences du compte Appwrite
async function syncSettings(userId: string) {
  const user = await account.get<{ settings?: string }>();
  checkUser(userId);
  if (user.$id !== userId) throw new AccountChanged();

  const local = useSettings.getState();
  const remote: SyncedSettings | null = user.prefs.settings ? JSON.parse(user.prefs.settings) : null;

  if (remote && (!local.updatedAt || Date.parse(remote.updatedAt) > Date.parse(local.updatedAt))) {
    local.replace(remote);
  } else if (local.updatedAt && local.updatedAt !== remote?.updatedAt) {
    const { weeklyGoal, goalHistory, updatedAt } = local;
    await account.updatePrefs({
      prefs: { ...user.prefs, settings: JSON.stringify({ weeklyGoal, goalHistory, updatedAt }) },
    });
  }
}

// Reçoit les lignes modifiées depuis la dernière fois
async function pull<Row extends Models.Row>(tableId: string, userId: string, merge: (rows: Row[]) => void) {
  const since = useAccount.getState().pulledAt[tableId];
  let latest = since;
  let cursor: string | undefined;

  while (true) {
    const queries = [Query.orderAsc('$updatedAt'), Query.limit(PAGE_SIZE)];
    if (since) queries.push(Query.greaterThanEqual('$updatedAt', since));
    if (cursor) queries.push(Query.cursorAfter(cursor));

    const { rows } = await tables.listRows<Row>({ databaseId: DATABASE_ID, tableId, queries, total: false });
    checkUser(userId);
    if (rows.length === 0) break;
    merge(rows);
    cursor = rows[rows.length - 1].$id;
    latest = rows[rows.length - 1].$updatedAt;
    if (rows.length < PAGE_SIZE) break;
  }

  if (latest) {
    useAccount.setState((state) => ({ pulledAt: { ...state.pulledAt, [tableId]: latest } }));
  }
}

const pullSessions = (userId: string) =>
  pull<SessionRow>(SESSIONS_TABLE, userId, (rows) =>
    useSessions.getState().mergeRemote(
      rows.map(({ date, status, updatedAt }) => ({
        key: date,
        value: status === DELETED ? null : status,
        updatedAt,
      }))
    )
  );

const pullWeights = (userId: string) =>
  pull<WeightRow>(WEIGHTS_TABLE, userId, (rows) =>
    useWeights
      .getState()
      .mergeRemote(rows.map(({ date, kg, updatedAt }) => ({ key: date, value: kg, updatedAt })))
  );

// Envoie les modifications une par une. Chaque ligne n'est visible que par son propriétaire.
async function push<T>(
  tableId: string,
  userId: string,
  changes: Change<T>[],
  toData: (value: T | null) => object,
  markSent: (date: string, updatedAt: string) => void
) {
  const owner = Role.user(userId);
  for (const { key, value, updatedAt } of changes) {
    await tables.upsertRow({
      databaseId: DATABASE_ID,
      tableId,
      rowId: `${userId}_${key}`,
      data: { date: key, updatedAt, ...toData(value) },
      permissions: [Permission.read(owner), Permission.update(owner), Permission.delete(owner)],
    });
    checkUser(userId);
    markSent(key, updatedAt);
  }
}

function pushSessions(userId: string) {
  const state = useSessions.getState();
  return push(
    SESSIONS_TABLE,
    userId,
    getChanges(state.sessions, state),
    (status) => ({ status: status ?? DELETED }),
    state.markSent
  );
}

function pushWeights(userId: string) {
  const state = useWeights.getState();
  return push(WEIGHTS_TABLE, userId, getChanges(state.weights, state), (kg) => ({ kg }), state.markSent);
}
