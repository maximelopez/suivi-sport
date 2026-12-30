import { Account, AppwriteException, Client, TablesDB } from 'react-native-appwrite';

const client = new Client()
  .setEndpoint(process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!)
  .setProject(process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!)
  // Doit correspondre à l'app enregistrée dans la console Appwrite
  .setPlatform('com.maximelopez.suivisport');

export const account = new Account(client);
export const tables = new TablesDB(client);

export const DATABASE_ID = 'seances';
export const SESSIONS_TABLE = 'sessions';
export const WEIGHTS_TABLE = 'weights';

export type AppwriteError = 'network' | 'session' | 'code' | 'email' | 'rate-limit' | 'paused' | 'setup' | 'unknown';

export function getErrorKind(error: unknown): AppwriteError {
  // Sans code, la requête n'a pas atteint le serveur
  if (!(error instanceof AppwriteException) || !error.code) return 'network';
  if (error.type === 'user_invalid_token') return 'code';
  if (error.type.includes('paused')) return 'paused';
  if (error.code === 429) return 'rate-limit';
  if (error.code === 400 && error.message.includes('email')) return 'email';
  // Table absente, colonne ou permission incorrecte, app non enregistrée dans la console
  if (error.type === 'user_unauthorized' || [400, 403, 404].includes(error.code)) return 'setup';
  if (error.code === 401) return 'session';
  return 'unknown';
}
