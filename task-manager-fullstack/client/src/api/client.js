/**
 * Tiny fetch wrapper for the backend API.
 *
 * - Base URL is empty in dev (Vite proxies /api -> :3001) and set via
 *   VITE_API_URL in production builds.
 * - Attaches the stored JWT as a Bearer token when present.
 * - Unwraps the `{ data }` / `{ error }` envelope, throwing an Error with the
 *   server message (and status) on failure so callers can try/catch.
 */
const BASE = import.meta.env.VITE_API_URL || "";

const TOKEN_KEY = "tm_token";
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export async function apiFetch(path, { method = "GET", body } = {}) {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      "content-type": "application/json",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const json = await res.json().catch(() => null);

  if (!res.ok) {
    const message = json?.error?.message || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return json?.data;
}
