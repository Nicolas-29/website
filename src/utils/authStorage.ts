import {
  getInitialDemoUsers,
  type AuthSession,
  type LocalUserRecord,
} from './authHelpers';

const USERS_KEY = 'cinearco_auth_demo_users_v1';
const SESSION_KEY = 'cinearco_auth_demo_session_v1';

export function loadLocalUsers(): LocalUserRecord[] {
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    if (!raw) {
      const seed = getInitialDemoUsers();
      window.localStorage.setItem(USERS_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as LocalUserRecord[];
    }
  } catch {
    // Ignore storage errors (private browsing/quota)
  }
  return getInitialDemoUsers();
}

export function saveLocalUsers(users: LocalUserRecord[]): void {
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage errors
  }
}

export function loadActiveSession(): AuthSession | null {
  try {
    const fromLocal = window.localStorage.getItem(SESSION_KEY);
    if (fromLocal) return JSON.parse(fromLocal) as AuthSession;
    const fromSession = window.sessionStorage.getItem(SESSION_KEY);
    if (fromSession) return JSON.parse(fromSession) as AuthSession;
  } catch {
    // Ignore storage errors
  }
  return null;
}

export function saveActiveSession(session: AuthSession | null): void {
  try {
    window.localStorage.removeItem(SESSION_KEY);
    window.sessionStorage.removeItem(SESSION_KEY);
    if (!session) return;
    const target = session.rememberMe
      ? window.localStorage
      : window.sessionStorage;
    target.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage errors
  }
}
