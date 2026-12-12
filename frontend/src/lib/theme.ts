import { useEffect, useState } from 'react';

export type Theme = 'dark' | 'light';

const STORAGE_KEY = 'aidd_theme';
const DEFAULT_THEME: Theme = 'dark';

export function getStoredTheme(): Theme | null {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

export function getResolvedTheme(): Theme {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'light' || attr === 'dark') return attr;
  return getStoredTheme() === 'light' ? 'light' : DEFAULT_THEME;
}

export function applyTheme(target: Theme, persist = true, animate = false): void {
  const root = document.documentElement;
  if (animate) root.classList.add('theme-switching');

  root.setAttribute('data-theme', target);
  root.style.colorScheme = target;

  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) meta.content = target;

  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, target);
    } catch {
      // Ignore storage quota/privacy-mode errors
    }
  }

  if (animate) {
    window.setTimeout(() => root.classList.remove('theme-switching'), 450);
  }
}

export function initThemeSync(): () => void {
  applyTheme(getStoredTheme() === 'light' ? 'light' : DEFAULT_THEME, false, false);

  const syncFromStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      applyTheme(getStoredTheme() === 'light' ? 'light' : DEFAULT_THEME, false, false);
    }
  };

  window.addEventListener('storage', syncFromStorage);
  return () => window.removeEventListener('storage', syncFromStorage);
}

export function useTheme(): Theme {
  const [theme, setTheme] = useState<Theme>(getResolvedTheme);

  useEffect(() => {
    const update = () => setTheme(getResolvedTheme());
    update();
    const obs = new MutationObserver(update);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);

  return theme;
}
