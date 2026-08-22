export function readStore<T>(key: string, fallback: T): T {
  if (typeof localStorage === "undefined") return fallback;
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStore<T>(key: string, value: T): T {
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(key, JSON.stringify(value));
  }
  return value;
}

export function nextId(prefix: "RR" | "MP" | "SUP" | "EV", existingIds: string[]): string {
  const highest = existingIds
    .map((id) => Number(id.replace(`${prefix}-`, "")))
    .filter(Number.isFinite)
    .sort((a, b) => b - a)[0] ?? 0;
  return `${prefix}-${String(highest + 1).padStart(3, "0")}`;
}
