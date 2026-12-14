import { formSchema } from './form-schema';
import { readStorage } from './read-storage';
import { storageKeys } from './storage-keys';
import { writeStorage } from './write-storage';

import type { FormValues } from './form-schema';

// A Receipt Draft exists only when the user explicitly keeps it; nothing autosaves.
export const draftStorage = {
  save(values: FormValues) {
    return writeStorage(storageKeys.draft, { version: 1, values });
  },

  load(): FormValues | null {
    const raw = readStorage(storageKeys.draft);
    if (raw.status !== 'ok') return null;
    const stored = raw.value as { version?: unknown; values?: unknown } | null;
    if (stored?.version !== 1) return null;
    const parsed = formSchema.safeParse(stored.values);
    return parsed.success ? parsed.data : null;
  },

  clear(): boolean {
    try {
      localStorage.removeItem(storageKeys.draft);
      return true;
    } catch {
      return false;
    }
  },
};
