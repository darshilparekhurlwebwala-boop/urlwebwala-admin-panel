export function isApiConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_URL,
  );
}

export function readDemoRecords<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  const value = window.localStorage.getItem(`urlwebwala_demo_${key}`);
  if (!value) return [];
  try {
    return JSON.parse(value) as T[];
  } catch {
    return [];
  }
}

export function writeDemoRecords<T>(key: string, records: T[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(`urlwebwala_demo_${key}`, JSON.stringify(records));
}
