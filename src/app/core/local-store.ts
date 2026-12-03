function attempt<T>(action: () => T, fallback: T): T {
  try {
    return action();
  } catch {
    return fallback;
  }
}

export function readText(key: string): string | null {
  return attempt(() => localStorage.getItem(key), null);
}

export function writeText(key: string, value: string): void {
  attempt(() => localStorage.setItem(key, value), undefined);
}

export function removeKey(key: string): void {
  attempt(() => localStorage.removeItem(key), undefined);
}

export function readJson<T>(key: string, fallback: T): T {
  const raw = readText(key);
  return raw === null ? fallback : attempt(() => JSON.parse(raw) as T, fallback);
}

export function writeJson(key: string, value: unknown): void {
  writeText(key, JSON.stringify(value));
}

export function readList<T>(key: string): T[] {
  const parsed = readJson<unknown>(key, []);
  return Array.isArray(parsed) ? (parsed as T[]) : [];
}

export function writeList<T>(key: string, value: T[]): void {
  writeJson(key, value);
}

export function createId(): string {
  return crypto.randomUUID();
}
