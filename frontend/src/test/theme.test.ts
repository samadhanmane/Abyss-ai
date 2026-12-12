import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { applyTheme, getResolvedTheme, getStoredTheme, initThemeSync } from "@/lib/theme";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

describe("theme", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", createMemoryStorage());
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.style.colorScheme = "";
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("defaults to dark mode on initial load and refresh even if OS prefers light", () => {
    vi.spyOn(window, "matchMedia").mockImplementation((query: string) => ({
      matches: query === "(prefers-color-scheme: light)",
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }));

    expect(getStoredTheme()).toBeNull();
    expect(getResolvedTheme()).toBe("dark");

    const cleanup = initThemeSync();
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(document.documentElement.style.colorScheme).toBe("dark");
    cleanup();
  });

  it("uses light mode only when explicitly selected and keeps it on refresh", () => {
    applyTheme("light", true, false);
    expect(getStoredTheme()).toBe("light");
    expect(getResolvedTheme()).toBe("light");

    document.documentElement.removeAttribute("data-theme");
    const cleanup = initThemeSync();
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    cleanup();
  });

  it("stays dark after switching back from light mode", () => {
    applyTheme("light", true, false);
    applyTheme("dark", true, false);
    expect(getStoredTheme()).toBe("dark");
    expect(getResolvedTheme()).toBe("dark");

    document.documentElement.removeAttribute("data-theme");
    const cleanup = initThemeSync();
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    cleanup();
  });
});
