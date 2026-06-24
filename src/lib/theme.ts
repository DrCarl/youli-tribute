export interface Theme {
  id: string;
  name: string;
  group: 'song' | 'mood';
}

export const THEMES: Theme[] = [
  { id: 'mlkh', name: '末路狂花', group: 'song' },
  { id: 'ggyc', name: '高贵与丑', group: 'song' },
  { id: 'yzbs', name: '有一种悲伤', group: 'song' },
  { id: 'neon', name: '午夜霓虹', group: 'mood' },
  { id: 'sunset', name: '暖夕阳', group: 'mood' },
  { id: 'noir', name: '极简银黑', group: 'mood' },
];

export const DEFAULT_THEME = 'mlkh';
const STORAGE_KEY = 'byl-theme';
const ids = (): string[] => THEMES.map((t) => t.id);
const isValid = (id: string | null | undefined): id is string => !!id && ids().includes(id);

export function getStoredTheme(): string {
  const v = localStorage.getItem(STORAGE_KEY);
  return isValid(v) ? v : DEFAULT_THEME;
}

export function applyTheme(id: string | null | undefined): string {
  const theme = isValid(id) ? id : DEFAULT_THEME;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(STORAGE_KEY, theme);
  return theme;
}

export function cycleTheme(): string {
  const current = document.documentElement.getAttribute('data-theme') || DEFAULT_THEME;
  const idx = ids().indexOf(current);
  const next = ids()[(idx + 1) % ids().length];
  return applyTheme(next);
}

export function initTheme(): string {
  return applyTheme(getStoredTheme());
}
