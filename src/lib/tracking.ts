// Suivi des modifications, pour la synchronisation.
// Une valeur supprimée garde sa date de modification : c'est ce qui permet de la supprimer aussi en ligne.
export type Tracking = {
  updatedAt: Record<string, string>;
  // Ce qui reste à envoyer
  dirty: Record<string, true>;
};

export type Change<T> = { key: string; value: T | null; updatedAt: string };

export const EMPTY_TRACKING: Tracking = { updatedAt: {}, dirty: {} };

// Pour les valeurs notées avant l'arrivée de la synchronisation
const UNKNOWN_DATE = '2000-01-01T00:00:00.000Z';

export function touch(tracking: Tracking, key: string): Tracking {
  return {
    updatedAt: { ...tracking.updatedAt, [key]: new Date().toISOString() },
    dirty: { ...tracking.dirty, [key]: true },
  };
}

export function touchAll(values: Record<string, unknown>, tracking: Tracking): Tracking {
  const updatedAt = { ...tracking.updatedAt };
  for (const key of Object.keys(values)) updatedAt[key] ??= UNKNOWN_DATE;
  return { updatedAt, dirty: Object.fromEntries(Object.keys(updatedAt).map((key) => [key, true])) };
}

// Intègre ce qui vient du serveur : pour chaque valeur, la modification la plus récente gagne
export function mergeRemote<T>(
  values: Record<string, T>,
  tracking: Tracking,
  changes: Change<T>[]
): Tracking & { values: Record<string, T> } {
  const merged = { ...values };
  const updatedAt = { ...tracking.updatedAt };
  const dirty = { ...tracking.dirty };

  for (const change of changes) {
    const localDate = updatedAt[change.key];
    if (localDate && Date.parse(localDate) > Date.parse(change.updatedAt)) {
      dirty[change.key] = true;
      continue;
    }
    if (change.value === null) delete merged[change.key];
    else merged[change.key] = change.value;
    updatedAt[change.key] = change.updatedAt;
    delete dirty[change.key];
  }
  return { values: merged, updatedAt, dirty };
}

export function getChanges<T>(values: Record<string, T>, tracking: Tracking): Change<T>[] {
  return Object.keys(tracking.dirty).map((key) => ({
    key,
    value: values[key] ?? null,
    updatedAt: tracking.updatedAt[key] ?? UNKNOWN_DATE,
  }));
}

// Un envoi est terminé, sauf si la valeur a encore changé entre-temps
export function markSent(tracking: Tracking, key: string, sentUpdatedAt: string): Tracking {
  if ((tracking.updatedAt[key] ?? UNKNOWN_DATE) !== sentUpdatedAt) return tracking;
  const dirty = { ...tracking.dirty };
  delete dirty[key];
  return { ...tracking, dirty };
}
