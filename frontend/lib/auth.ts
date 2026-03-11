import { ROLE_HOME_ROUTE } from "./constants";
import { Role, SessionData } from "./types";

const SESSION_KEY = "hemolink.session";

export function saveSession(session: SessionData) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function getSession(): SessionData | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionData;
  } catch {
    return null;
  }
}

export function clearSession() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SESSION_KEY);
}

export function getToken() {
  return getSession()?.accessToken ?? null;
}

export function getRoleHome(role: Role) {
  return ROLE_HOME_ROUTE[role];
}
