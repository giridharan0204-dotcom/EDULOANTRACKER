import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';
export type EffectsQuality = 'high' | 'balanced' | 'minimal';
export type AccentId = 'teal' | 'blue' | 'indigo' | 'emerald' | 'amber' | 'slate';

export interface AccentPreset {
  id: AccentId;
  label: string;
  swatch: string;
  light: {
    accent: string;
    hover: string;
    contrast: string;
    soft: string;
    softText: string;
    border: string;
  };
  dark: {
    accent: string;
    hover: string;
    contrast: string;
    soft: string;
    softText: string;
    border: string;
  };
}

export const ACCENT_PRESETS: AccentPreset[] = [
  {
    id: 'teal',
    label: 'EduFin Teal',
    swatch: '#0D9488',
    light: {
      accent: '#0D9488',
      hover: '#0F766E',
      contrast: '#FFFFFF',
      soft: 'rgba(13, 148, 136, 0.10)',
      softText: '#0F766E',
      border: 'rgba(13, 148, 136, 0.30)',
    },
    dark: {
      accent: '#14B8A6',
      hover: '#2DD4BF',
      contrast: '#09090B',
      soft: 'rgba(20, 184, 166, 0.14)',
      softText: '#5EEAD4',
      border: 'rgba(45, 212, 191, 0.32)',
    },
  },
  {
    id: 'blue',
    label: 'Cobalt Blue',
    swatch: '#2563EB',
    light: {
      accent: '#2563EB',
      hover: '#1D4ED8',
      contrast: '#FFFFFF',
      soft: 'rgba(37, 99, 235, 0.10)',
      softText: '#1D4ED8',
      border: 'rgba(37, 99, 235, 0.30)',
    },
    dark: {
      accent: '#60A5FA',
      hover: '#93C5FD',
      contrast: '#09090B',
      soft: 'rgba(96, 165, 250, 0.14)',
      softText: '#93C5FD',
      border: 'rgba(96, 165, 250, 0.32)',
    },
  },
  {
    id: 'indigo',
    label: 'Royal Indigo',
    swatch: '#4F46E5',
    light: {
      accent: '#4F46E5',
      hover: '#4338CA',
      contrast: '#FFFFFF',
      soft: 'rgba(79, 70, 229, 0.10)',
      softText: '#4338CA',
      border: 'rgba(79, 70, 229, 0.28)',
    },
    dark: {
      accent: '#818CF8',
      hover: '#A5B4FC',
      contrast: '#09090B',
      soft: 'rgba(129, 140, 248, 0.14)',
      softText: '#A5B4FC',
      border: 'rgba(129, 140, 248, 0.32)',
    },
  },
  {
    id: 'emerald',
    label: 'Forest Emerald',
    swatch: '#059669',
    light: {
      accent: '#059669',
      hover: '#047857',
      contrast: '#FFFFFF',
      soft: 'rgba(5, 150, 105, 0.10)',
      softText: '#047857',
      border: 'rgba(5, 150, 105, 0.30)',
    },
    dark: {
      accent: '#34D399',
      hover: '#6EE7B7',
      contrast: '#09090B',
      soft: 'rgba(52, 211, 153, 0.14)',
      softText: '#6EE7B7',
      border: 'rgba(52, 211, 153, 0.32)',
    },
  },
  {
    id: 'amber',
    label: 'Banking Gold',
    swatch: '#D97706',
    light: {
      accent: '#B45309',
      hover: '#92400E',
      contrast: '#FFFFFF',
      soft: 'rgba(217, 119, 6, 0.10)',
      softText: '#92400E',
      border: 'rgba(217, 119, 6, 0.32)',
    },
    dark: {
      accent: '#FBBF24',
      hover: '#FCD34D',
      contrast: '#09090B',
      soft: 'rgba(251, 191, 36, 0.14)',
      softText: '#FCD34D',
      border: 'rgba(251, 191, 36, 0.32)',
    },
  },
  {
    id: 'slate',
    label: 'Carbon Slate',
    swatch: '#334155',
    light: {
      accent: '#18181B',
      hover: '#27272A',
      contrast: '#FFFFFF',
      soft: 'rgba(24, 24, 27, 0.08)',
      softText: '#18181B',
      border: 'rgba(24, 24, 27, 0.24)',
    },
    dark: {
      accent: '#F4F4F5',
      hover: '#E4E4E7',
      contrast: '#09090B',
      soft: 'rgba(244, 244, 245, 0.12)',
      softText: '#F4F4F5',
      border: 'rgba(244, 244, 245, 0.28)',
    },
  },
];

export const APPEARANCE_STORAGE_KEY = 'edufin_appearance_v1';

interface AppearancePrefs {
  themeMode: ThemeMode;
  accentId: AccentId;
  effectsQuality: EffectsQuality;
}

const DEFAULT_PREFS: AppearancePrefs = {
  themeMode: 'system',
  accentId: 'teal',
  effectsQuality: 'balanced',
};

function readStoredPrefs(): AppearancePrefs {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(APPEARANCE_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<AppearancePrefs>;

    const validMode: ThemeMode =
      parsed.themeMode === 'light' || parsed.themeMode === 'dark' || parsed.themeMode === 'system'
        ? parsed.themeMode
        : DEFAULT_PREFS.themeMode;

    const validAccent: AccentId = ACCENT_PRESETS.some((p) => p.id === parsed.accentId)
      ? (parsed.accentId as AccentId)
      : DEFAULT_PREFS.accentId;

    const validEffects: EffectsQuality =
      parsed.effectsQuality === 'high' ||
      parsed.effectsQuality === 'balanced' ||
      parsed.effectsQuality === 'minimal'
        ? parsed.effectsQuality
        : DEFAULT_PREFS.effectsQuality;

    return {
      themeMode: validMode,
      accentId: validAccent,
      effectsQuality: validEffects,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

interface ThemeContextValue {
  themeMode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  accentId: AccentId;
  accentPreset: AccentPreset;
  effectsQuality: EffectsQuality;
  setThemeMode: (mode: ThemeMode) => void;
  setAccentId: (id: AccentId) => void;
  setEffectsQuality: (quality: EffectsQuality) => void;
  resetAppearance: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prefs, setPrefs] = useState<AppearancePrefs>(() => readStoredPrefs());
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() => getSystemTheme());

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const resolvedTheme: ResolvedTheme =
    prefs.themeMode === 'system' ? systemTheme : prefs.themeMode;

  const accentPreset = useMemo(
    () => ACCENT_PRESETS.find((p) => p.id === prefs.accentId) || ACCENT_PRESETS[0],
    [prefs.accentId]
  );

  // Sync DOM root classes and CSS custom properties immediately
  useEffect(() => {
    const root = document.documentElement;
    if (resolvedTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    root.setAttribute('data-effects', prefs.effectsQuality);
    root.setAttribute('data-accent', prefs.accentId);

    const tokens = resolvedTheme === 'dark' ? accentPreset.dark : accentPreset.light;
    root.style.setProperty('--accent', tokens.accent);
    root.style.setProperty('--accent-hover', tokens.hover);
    root.style.setProperty('--accent-contrast', tokens.contrast);
    root.style.setProperty('--accent-soft', tokens.soft);
    root.style.setProperty('--accent-soft-text', tokens.softText);
    root.style.setProperty('--accent-border', tokens.border);

    try {
      window.localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts
    }
  }, [prefs, resolvedTheme, accentPreset]);

  const setThemeMode = useCallback((themeMode: ThemeMode) => {
    setPrefs((prev) => ({ ...prev, themeMode }));
  }, []);

  const setAccentId = useCallback((accentId: AccentId) => {
    setPrefs((prev) => ({ ...prev, accentId }));
  }, []);

  const setEffectsQuality = useCallback((effectsQuality: EffectsQuality) => {
    setPrefs((prev) => ({ ...prev, effectsQuality }));
  }, []);

  const resetAppearance = useCallback(() => {
    setPrefs(DEFAULT_PREFS);
  }, []);

  const value = useMemo(
    () => ({
      themeMode: prefs.themeMode,
      resolvedTheme,
      accentId: prefs.accentId,
      accentPreset,
      effectsQuality: prefs.effectsQuality,
      setThemeMode,
      setAccentId,
      setEffectsQuality,
      resetAppearance,
    }),
    [
      prefs.themeMode,
      prefs.accentId,
      prefs.effectsQuality,
      resolvedTheme,
      accentPreset,
      setThemeMode,
      setAccentId,
      setEffectsQuality,
      resetAppearance,
    ]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
