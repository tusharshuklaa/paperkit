type StorageRead =
  | { status: 'ok'; value: unknown }
  | { status: 'missing' }
  | { status: 'unavailable' }
  | { status: 'corrupt' };

export function readStorage(key: string): StorageRead {
  let raw: string | null;
  try {
    raw = localStorage.getItem(key);
  } catch {
    return { status: 'unavailable' };
  }
  if (raw === null) return { status: 'missing' };
  try {
    return { status: 'ok', value: JSON.parse(raw) as unknown };
  } catch {
    return { status: 'corrupt' };
  }
}
