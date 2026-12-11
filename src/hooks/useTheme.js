import { useCallback, useEffect, useState } from 'react';

export const THEME_STORAGE_KEY = 'accesscraft-theme';

function detectSystemTheme() {
  try {
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
  } catch {
    // Fallback to light
  }
  return 'light';
}

function readInitialTheme() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === 'light' || stored === 'dark') {
        return { theme: stored, hasExplicitPreference: true };
      }
    }
  } catch {
    // Ignore storage access failures (e.g., strict privacy mode)
  }
  return { theme: detectSystemTheme(), hasExplicitPreference: false };
}

export function useTheme() {
  const [state, setState] = useState(readInitialTheme);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', state.theme);
      document.documentElement.style.colorScheme = state.theme;
    }
  }, [state.theme]);

  // Listen to OS color-scheme changes only when no explicit localStorage preference is saved
  useEffect(() => {
    if (state.hasExplicitPreference) return undefined;
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event) => {
      setState((prev) =>
        prev.hasExplicitPreference
          ? prev
          : { theme: event.matches ? 'dark' : 'light', hasExplicitPreference: false }
      );
    };

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
    return undefined;
  }, [state.hasExplicitPreference]);

  const toggleTheme = useCallback(() => {
    setState((prev) => {
      const nextTheme = prev.theme === 'light' ? 'dark' : 'light';
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      } catch {
        // Ignore storage write errors
      }
      return { theme: nextTheme, hasExplicitPreference: true };
    });
  }, []);

  const resetThemeToSystem = useCallback(() => {
    try {
      window.localStorage.removeItem(THEME_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setState({
      theme: detectSystemTheme(),
      hasExplicitPreference: false,
    });
  }, []);

  return {
    theme: state.theme,
    hasExplicitPreference: state.hasExplicitPreference,
    toggleTheme,
    resetThemeToSystem,
  };
}
