import { useEffect, useState } from 'react';

export type Theme = 'dark' | 'light';

const STORAGE_KEY = 'aidd_theme';

function getSystemTheme(): Theme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'dark';
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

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
  return getStoredTheme() ?? getSystemTheme();
}

export function applyTheme(target: Theme, persist = true, animate = false): void {
  const root = document.documentElement;
  if (animate) root.classList.add('theme-switching');

  root.setAttribute('data-theme', target);
  root.style.colorScheme = target;

  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (persist) {
    const system = getSystemTheme();
    try {
      if (target === system) {
        localStorage.removeItem(STORAGE_KEY);
        if (meta) meta.content = 'light dark';
      } else {
        localStorage.setItem(STORAGE_KEY, target);
        if (meta) meta.content = target;
      }
    } catch {
      if (meta) meta.content = target;
    }
  } else if (meta) {
    meta.content = getStoredTheme() ?? 'light dark';
  }

  if (animate) {
    window.setTimeout(() => root.classList.remove('theme-switching'), 450);
  }
}

export function initThemeSync(): () => void {
  const syncFromSystem = () => {
    if (!getStoredTheme()) applyTheme(getSystemTheme(), false, false);
  };

  const syncFromStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      applyTheme(getStoredTheme() ?? getSystemTheme(), false, false);
    }
  };

  const mq = window.matchMedia?.('(prefers-color-scheme: light)');
  mq?.addEventListener?.('change', syncFromSystem);
  window.addEventListener('storage', syncFromStorage);

  return () => {
    mq?.removeEventListener?.('change', syncFromSystem);
    window.removeEventListener('storage', syncFromStorage);
  };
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
