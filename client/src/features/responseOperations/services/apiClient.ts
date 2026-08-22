export const API_ENDPOINTS = {
  rescueRequests: "/api/rescue-requests",
  missingPersons: "/api/missing-persons",
  supplies: "/api/supplies"
} as const;

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T | null> {
  try {
    const response = await fetch(path, {
      headers: { "Content-Type": "application/json", ...init?.headers },
      ...init
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}
