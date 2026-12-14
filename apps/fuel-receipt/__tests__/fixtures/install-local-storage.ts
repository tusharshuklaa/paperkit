export type FakeStorage = {
  data: Map<string, string>;
  failWrites: (name?: string) => void;
};

// Minimal localStorage stand-in for bun tests; failWrites() makes setItem throw until the next call to restore().
export function installLocalStorage(): FakeStorage {
  const data = new Map<string, string>();
  let failure: string | null = null;
  const storage = {
    get length() {
      return data.size;
    },
    key: (index: number) => Array.from(data.keys())[index] ?? null,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (failure) {
        const error = new Error('storage failure');
        error.name = failure;
        throw error;
      }
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
  };
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
  return {
    data,
    failWrites: (name = 'QuotaExceededError') => {
      failure = name;
    },
  };
}
