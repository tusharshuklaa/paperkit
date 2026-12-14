import { storageKeys } from './storage-keys';

export function clearSavedData(): boolean {
  try {
    const keys = Array.from({ length: localStorage.length }, (_, index) => localStorage.key(index));
    for (const key of keys) {
      if (key?.startsWith(storageKeys.prefix)) localStorage.removeItem(key);
    }
    return true;
  } catch {
    return false;
  }
}
