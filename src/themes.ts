import { settings, type Settings } from './settings';
import { renderDiagrams } from './reader/enhance';

export interface Theme {
  id: string;
  name: string;
  note: string;
  dark: boolean;
  bg: string;
  ink: string;
  accent: string;
}

export const THEMES: Theme[] = [
  { id: 'porcelain', name: 'Porcelain', note: 'Cool daylight', dark: false, bg: '#f2f4f0', ink: '#1d2622', accent: '#2c5b8c' },
  { id: 'linen', name: 'Linen', note: 'Warm paper', dark: false, bg: '#efe6d5', ink: '#33291d', accent: '#36694c' },
  { id: 'dawn', name: 'Dawn', note: 'Soft rose', dark: false, bg: '#f6eeec', ink: '#36222a', accent: '#9c3858' },
  { id: 'newsprint', name: 'Newsprint', note: 'Highest contrast', dark: false, bg: '#ffffff', ink: '#000000', accent: '#b3261e' },
  { id: 'lamplight', name: 'Lamplight', note: 'Warm evening', dark: true, bg: '#1d1a16', ink: '#e9e0d0', accent: '#e0ad54' },
  { id: 'graphite', name: 'Graphite', note: 'Neutral dark', dark: true, bg: '#1a1d21', ink: '#dadee3', accent: '#86b2f0' },
  { id: 'forest', name: 'Forest', note: 'Low-glare green', dark: true, bg: '#1b2822', ink: '#dbe5da', accent: '#c8d87a' },
  { id: 'blueprint', name: 'Blueprint', note: 'Technical notes', dark: true, bg: '#12294a', ink: '#e4ecf7', accent: '#ffd26a' },
  { id: 'midnight', name: 'Midnight', note: 'True black for OLED', dark: true, bg: '#000000', ink: '#c8c8c8', accent: '#6cc3a6' },
];

export interface FontChoice {
  id: string;
  name: string;
  stack: string;
  /** Lazy CSS import so unused faces are never downloaded. */
  load?: () => Promise<unknown>;
}

export const FONTS: FontChoice[] = [
  { id: 'literata', name: 'Literata', stack: "'Literata Variable', Georgia, serif" },
  {
    id: 'source-serif',
    name: 'Source Serif',
    stack: "'Source Serif 4 Variable', Georgia, serif",
    load: () => Promise.all([import('@fontsource-variable/source-serif-4'), import('@fontsource-variable/source-serif-4/wght-italic.css')]),
  },
  { id: 'hyperlegible', name: 'Hyperlegible', stack: "'Atkinson Hyperlegible', system-ui, sans-serif" },
  {
    id: 'opendyslexic',
    name: 'OpenDyslexic',
    stack: "'OpenDyslexic', 'Atkinson Hyperlegible', sans-serif",
    load: () => Promise.all([import('@fontsource/opendyslexic/400.css'), import('@fontsource/opendyslexic/700.css')]),
  },
  { id: 'typewriter', name: 'Typewriter', stack: "'JetBrains Mono Variable', ui-monospace, monospace" },
];

const dark = window.matchMedia('(prefers-color-scheme: dark)');

export function resolveTheme(id: string): Theme {
  if (id === 'auto') return THEMES.find((t) => t.id === (dark.matches ? 'graphite' : 'porcelain'))!;
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

let lastTheme = '';

/** Push settings onto the document as data attributes and CSS variables. */
export function applyAppearance(s: Settings): void {
  const root = document.documentElement;
  const theme = resolveTheme(s.theme);
  root.dataset.theme = theme.id;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.bg);

  const font = FONTS.find((f) => f.id === s.font) ?? FONTS[0];
  void font.load?.();
  root.style.setProperty('--font-body', font.stack);
  root.style.setProperty('--size', `${s.size}px`);
  root.style.setProperty('--measure', `${s.measure}ch`);
  root.style.setProperty('--leading', String(s.leading));

  if (lastTheme && lastTheme !== theme.id) {
    document.querySelectorAll<HTMLElement>('.prose').forEach((a) => void renderDiagrams(a));
  }
  lastTheme = theme.id;
}

dark.addEventListener('change', () => applyAppearance(settings.get()));
