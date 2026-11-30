import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { ThemeContext } from './ThemeContextCore';

const THEME_STORAGE_KEY = 'theme';
const THEME_PREFERENCES = ['light', 'dark', 'system'];

function getInitialPreference() {
  try {
    const savedPreference = window.localStorage.getItem(THEME_STORAGE_KEY);
    return THEME_PREFERENCES.includes(savedPreference) ? savedPreference : 'system';
  } catch (error) {
    console.error('Unable to read the saved theme preference.', error);
    return 'system';
  }
}

function getSystemTheme() {
  return typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export function ThemeProvider({ children }) {
  const [preference, setPreference] = useState(getInitialPreference);
  const [systemTheme, setSystemTheme] = useState(getSystemTheme);
  const theme = preference === 'system' ? systemTheme : preference;

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event) => setSystemTheme(event.matches ? 'dark' : 'light');

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, preference);
    } catch (error) {
      console.error('Unable to save the theme preference.', error);
    }
  }, [preference, theme]);

  const setThemePreference = useCallback((nextPreference) => {
    if (!THEME_PREFERENCES.includes(nextPreference)) {
      throw new Error(`Unsupported theme preference: ${nextPreference}`);
    }
    setPreference(nextPreference);
  }, []);

  const toggleTheme = useCallback(() => {
    setPreference(theme === 'dark' ? 'light' : 'dark');
  }, [theme]);

  const value = useMemo(
    () => ({ theme, preference, setThemePreference, toggleTheme }),
    [theme, preference, setThemePreference, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
