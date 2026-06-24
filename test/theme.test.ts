import { describe, it, expect, beforeEach } from 'vitest';
import { THEMES, DEFAULT_THEME, getStoredTheme, applyTheme, cycleTheme } from '../src/lib/theme.js';

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

describe('theme store', () => {
  it('exposes 6 themes with the default first being 末路狂花', () => {
    expect(THEMES.map((t) => t.id)).toEqual(['mlkh', 'ggyc', 'yzbs', 'neon', 'sunset', 'noir']);
    expect(DEFAULT_THEME).toBe('mlkh');
  });

  it('returns default theme when nothing stored', () => {
    expect(getStoredTheme()).toBe('mlkh');
  });

  it('returns stored theme when valid', () => {
    localStorage.setItem('byl-theme', 'yzbs');
    expect(getStoredTheme()).toBe('yzbs');
  });

  it('falls back to default when stored value is invalid', () => {
    localStorage.setItem('byl-theme', 'bogus');
    expect(getStoredTheme()).toBe('mlkh');
  });

  it('applyTheme sets data-theme attribute and persists', () => {
    applyTheme('neon');
    expect(document.documentElement.getAttribute('data-theme')).toBe('neon');
    expect(localStorage.getItem('byl-theme')).toBe('neon');
  });

  it('applyTheme ignores invalid id and keeps default', () => {
    applyTheme('bogus');
    expect(document.documentElement.getAttribute('data-theme')).toBe('mlkh');
  });

  it('cycleTheme advances to the next theme and wraps around', () => {
    applyTheme('noir'); // last
    const next = cycleTheme();
    expect(next).toBe('mlkh'); // wraps to first
    expect(document.documentElement.getAttribute('data-theme')).toBe('mlkh');
  });
});
