export interface Settings {
  theme: string;
  font: string;
  size: number;
  measure: number;
  leading: number;
  focus: boolean;
  /** Whether the outline in the margin is open. */
  outline: boolean;
  split: boolean;
  syncScroll: boolean;
}

const KEY = 'readerly:settings';

export const defaults: Settings = {
  theme: 'auto',
  font: 'literata',
  size: 19,
  measure: 66,
  leading: 1.7,
  focus: false,
  outline: true,
  split: false,
  syncScroll: false,
};

type Listener = (s: Settings) => void;

function load(): Settings {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return { ...defaults };
  }
}

let current = load();
const listeners = new Set<Listener>();

export const settings = {
  get: (): Settings => current,
  set(patch: Partial<Settings>): void {
    current = { ...current, ...patch };
    localStorage.setItem(KEY, JSON.stringify(current));
    listeners.forEach((fn) => fn(current));
  },
  subscribe(fn: Listener): void {
    listeners.add(fn);
    fn(current);
  },
};
