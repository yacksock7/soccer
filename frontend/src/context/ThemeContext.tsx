import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { ThemeProvider as SCThemeProvider } from 'styled-components';
import { themes, ThemeName, ThemeType, DEFAULT_THEME } from '@/styles/theme';

const STORAGE_KEY = 'apollo-fc-theme';

interface ThemeContextValue {
  themeName: ThemeName;
  theme: ThemeType;
  setTheme: (name: ThemeName) => void;
  isSettingsOpen: boolean;
  toggleSettings: () => void;
  closeSettings: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getStoredTheme(): ThemeName {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && stored in themes) return stored as ThemeName;
  } catch {}
  return DEFAULT_THEME;
}

export function ThemeContextProvider({ children }: { children: ReactNode }) {
  const [themeName, setThemeName] = useState<ThemeName>(getStoredTheme);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const setTheme = useCallback((name: ThemeName) => {
    setThemeName(name);
    try {
      localStorage.setItem(STORAGE_KEY, name);
    } catch {}
  }, []);

  const toggleSettings = useCallback(() => setIsSettingsOpen((v) => !v), []);
  const closeSettings = useCallback(() => setIsSettingsOpen(false), []);

  const theme = themes[themeName];

  useEffect(() => {
    document.documentElement.style.setProperty('--color-primary', theme.colors.primary);
    document.documentElement.style.setProperty('--color-secondary', theme.colors.secondary);
    document.documentElement.style.setProperty('--color-accent', theme.colors.accent);
    document.documentElement.style.setProperty('--color-gold', theme.colors.gold);
    document.documentElement.style.setProperty('--color-text', theme.colors.text);
    document.documentElement.style.setProperty('--color-text-muted', theme.colors.textMuted);
    document.documentElement.style.setProperty('--color-background', theme.colors.background);
    document.documentElement.style.setProperty('--color-surface', theme.colors.surface);
    document.documentElement.style.setProperty('--color-border', theme.colors.border);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ themeName, theme, setTheme, isSettingsOpen, toggleSettings, closeSettings }}>
      <SCThemeProvider theme={theme}>{children}</SCThemeProvider>
    </ThemeContext.Provider>
  );
}

export function useThemeContext() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useThemeContext must be used within ThemeContextProvider');
  return ctx;
}
