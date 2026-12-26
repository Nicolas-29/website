export type ThemeMode = 'dark' | 'light';

export const THEME_STORAGE_KEY = 'framer_theme_mode_v1';

export function resolveInitialTheme(
  stored: string | null | undefined,
  defaultMode: ThemeMode = 'dark',
): ThemeMode {
  if (stored === 'light' || stored === 'dark') {
    return stored;
  }
  return defaultMode;
}

export function toggleThemeMode(current: ThemeMode): ThemeMode {
  return current === 'dark' ? 'light' : 'dark';
}

export function loadStoredTheme(): ThemeMode {
  try {
    return resolveInitialTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'dark';
  }
}

export function saveStoredTheme(mode: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore storage errors
  }
}

export function applyThemeToDocument(mode: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', mode === 'dark');
  root.style.colorScheme = mode;
}
