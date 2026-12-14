export type SaveResult = { saved: true } | { saved: false; reason: 'quota' | 'unavailable' };

// setItem throws before changing anything, so a failed write keeps the previously saved value.
export function writeStorage(key: string, value: unknown): SaveResult {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return { saved: true };
  } catch (error) {
    const quota = error instanceof Error && error.name === 'QuotaExceededError';
    return { saved: false, reason: quota ? 'quota' : 'unavailable' };
  }
}
