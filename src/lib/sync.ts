import { Permission, Query, Role, type Models } from 'react-native-appwrite';

import { account, DATABASE_ID, getErrorKind, SESSIONS_TABLE, tables, WEIGHTS_TABLE } from '@/lib/appwrite';
import { getChanges, type Change } from '@/lib/tracking';
import { hasNewer, mergeWorkouts } from '@/lib/workouts';
import { useAccount } from '@/stores/account';
import { getEntries, useSessions, type SessionStatus } from '@/stores/sessions';
import { useSettings, type SyncedSettings } from '@/stores/settings';
import { useWeights } from '@/stores/weights';
import { useWorkouts, type Workouts } from '@/stores/workouts';

const PAGE_SIZE = 100;
const DELETED = 'deleted';

type SessionRow = Models.Row & {
  date: string;
  status: SessionStatus | typeof DELETED;
  workoutId: string | null;
  updatedAt: string;
};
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
    await syncPrefs(userId);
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

// L'objectif et les séances créées sont rangés dans les préférences du compte Appwrite
async function syncPrefs(userId: string) {
  const user = await account.get<{ settings?: string; workouts?: string }>();
  checkUser(userId);
  if (user.$id !== userId) throw new AccountChanged();
  const changes: { settings?: string; workouts?: string } = {};

  const settings = useSettings.getState();
  const remoteSettings: SyncedSettings | null = user.prefs.settings ? JSON.parse(user.prefs.settings) : null;
  if (
    remoteSettings &&
    (!settings.updatedAt || Date.parse(remoteSettings.updatedAt) > Date.parse(settings.updatedAt))
  ) {
    settings.replace(remoteSettings);
  } else if (settings.updatedAt && settings.updatedAt !== remoteSettings?.updatedAt) {
    const { weeklyGoal, goalHistory, updatedAt } = settings;
    changes.settings = JSON.stringify({ weeklyGoal, goalHistory, updatedAt });
  }

  const { workouts, replace } = useWorkouts.getState();
  const remoteWorkouts: Workouts = user.prefs.workouts ? JSON.parse(user.prefs.workouts) : {};
  const merged = mergeWorkouts(workouts, remoteWorkouts);
  if (hasNewer(remoteWorkouts, workouts)) replace(merged);
  if (hasNewer(workouts, remoteWorkouts)) changes.workouts = JSON.stringify(merged);

  if (Object.keys(changes).length > 0) await account.updatePrefs({ prefs: { ...user.prefs, ...changes } });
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
      rows.map(({ date, status, workoutId, updatedAt }) => ({
        key: date,
        value: status === DELETED ? null : { status, workoutId },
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
    getChanges(getEntries(state), state),
    (entry) => ({ status: entry?.status ?? DELETED, workoutId: entry?.workoutId ?? null }),
    state.markSent
  );
}

function pushWeights(userId: string) {
  const state = useWeights.getState();
  return push(WEIGHTS_TABLE, userId, getChanges(state.weights, state), (kg) => ({ kg }), state.markSent);
}
