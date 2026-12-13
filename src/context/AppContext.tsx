import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { RecentFileMeta, RecentToolEntry, ThemeMode } from '../types/tool';

interface AppContextValue {
  theme: ThemeMode;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  favorites: string[];
  toggleFavorite: (toolId: string) => void;
  isFavorite: (toolId: string) => boolean;
  recents: RecentToolEntry[];
  recordToolVisit: (toolId: string) => void;
  recentFiles: RecentFileMeta[];
  recordProcessedFile: (file: File, toolId: string) => void;
  clearRecents: () => void;
  clearFavorites: () => void;
  clearRecentFiles: () => void;
  stagedFiles: File[];
  setStagedFiles: (files: File[]) => void;
  consumeStagedFiles: () => File[];
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEYS = {
  THEME: 'kitforge:theme',
  FAVORITES: 'kitforge:favorites',
  RECENTS: 'kitforge:recents',
  RECENT_FILES: 'kitforge:recent-files',
};

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.THEME) as ThemeMode | null;
      return stored && ['light', 'dark', 'system'].includes(stored) ? stored : 'system';
    } catch {
      return 'system';
    }
  });

  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>(() => {
    try {
      return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [favorites, setFavorites] = useState<string[]>(() => readJsonStorage(STORAGE_KEYS.FAVORITES, []));
  const [recents, setRecents] = useState<RecentToolEntry[]>(() => readJsonStorage(STORAGE_KEYS.RECENTS, []));
  const [recentFiles, setRecentFiles] = useState<RecentFileMeta[]>(() =>
    readJsonStorage(STORAGE_KEYS.RECENT_FILES, [])
  );
  const [stagedFiles, setStagedFiles] = useState<File[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);

  // Sync theme with <html> class and system preference
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && media.matches);
      setResolvedTheme(dark ? 'dark' : 'light');
      document.documentElement.classList.toggle('dark', dark);
    };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme]);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, next);
    } catch {
      // ignore quota errors
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  }, [resolvedTheme, setTheme]);

  // Ctrl+K / Cmd+K global shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleFavorite = useCallback((toolId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(toolId) ? prev.filter((id) => id !== toolId) : [toolId, ...prev];
      try {
        localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const isFavorite = useCallback((toolId: string) => favorites.includes(toolId), [favorites]);

  const recordToolVisit = useCallback((toolId: string) => {
    setRecents((prev) => {
      const filtered = prev.filter((item) => item.id !== toolId);
      const next = [{ id: toolId, timestamp: Date.now() }, ...filtered].slice(0, 12);
      try {
        localStorage.setItem(STORAGE_KEYS.RECENTS, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const recordProcessedFile = useCallback((file: File, toolId: string) => {
    // Store only safe metadata, never file contents or paths
    const entry: RecentFileMeta = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      size: file.size,
      type: file.type || 'application/octet-stream',
      toolId,
      timestamp: Date.now(),
    };
    setRecentFiles((prev) => {
      const next = [entry, ...prev].slice(0, 10);
      try {
        localStorage.setItem(STORAGE_KEYS.RECENT_FILES, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const clearRecents = useCallback(() => {
    setRecents([]);
    localStorage.removeItem(STORAGE_KEYS.RECENTS);
  }, []);

  const clearFavorites = useCallback(() => {
    setFavorites([]);
    localStorage.removeItem(STORAGE_KEYS.FAVORITES);
  }, []);

  const clearRecentFiles = useCallback(() => {
    setRecentFiles([]);
    localStorage.removeItem(STORAGE_KEYS.RECENT_FILES);
  }, []);

  const consumeStagedFiles = useCallback(() => {
    const files = stagedFiles;
    if (files.length > 0) {
      setStagedFiles([]);
    }
    return files;
  }, [stagedFiles]);

  return (
    <AppContext.Provider
      value={{
        theme,
        resolvedTheme,
        setTheme,
        toggleTheme,
        favorites,
        toggleFavorite,
        isFavorite,
        recents,
        recordToolVisit,
        recentFiles,
        recordProcessedFile,
        clearRecents,
        clearFavorites,
        clearRecentFiles,
        stagedFiles,
        setStagedFiles,
        consumeStagedFiles,
        searchOpen,
        setSearchOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
