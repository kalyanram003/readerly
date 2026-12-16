import '@fontsource-variable/literata';
import '@fontsource-variable/literata/wght-italic.css';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import '@fontsource-variable/jetbrains-mono';
import 'katex/dist/katex.min.css';
import './styles/themes.css';
import './styles/base.css';
import './styles/prose.css';
import './styles/home.css';
import './styles/rail.css';
import './styles/appearance.css';

import { icons } from './icons';
import { Pane } from './reader/pane';
import { renderHome } from './ui/home';
import { ACCEPT, loadFile } from './loader';
import { parseMarkdown } from './parsers/markdown';
import { settings } from './settings';
import { applyAppearance } from './themes';
import { createAppearancePanel } from './ui/appearance';
import welcomeSource from '../content/welcome.md?raw';

const app = document.getElementById('app')!;
app.innerHTML = `
  <header class="topbar">
    <button class="brand" data-act="home" title="Home">${icons.logo}<span>mdviewer</span></button>
    <button class="tool" data-act="appearance" aria-expanded="false" aria-controls="appearance" title="Theme, typeface and size">${icons.type}<span class="label">Appearance</span></button>
    <button class="tool" data-act="focus" aria-pressed="false" title="Dim everything but the paragraph you're reading">${icons.focus}<span class="label">Focus</span></button>
    <button class="tool primary" data-act="open">${icons.open}<span class="label">Open</span></button>
  </header>
  <main class="workspace"></main>
  <input type="file" class="sr-only" accept="${ACCEPT}" multiple tabindex="-1" />`;

const panel = createAppearancePanel();
app.appendChild(panel);
settings.subscribe(applyAppearance);

function togglePanel(force?: boolean): void {
  const open = force ?? panel.hidden;
  panel.hidden = !open;
  app.querySelector('[data-act="appearance"]')!.setAttribute('aria-expanded', String(open));
}

document.addEventListener('pointerdown', (e) => {
  const t = e.target as Element;
  if (!panel.hidden && !panel.contains(t) && !t.closest('[data-act="appearance"]')) togglePanel(false);
});

const workspace = app.querySelector<HTMLElement>('.workspace')!;
const picker = app.querySelector<HTMLInputElement>('input[type=file]')!;
let pickTarget: Pane;

const handlers = {
  onFiles: (p: Pane, files: FileList | File[]) => void openFiles(p, files),
  onClose: (p: Pane) => goHome(p),
  onReplace: (p: Pane) => pick(p),
};

const panes = [new Pane(0, handlers)];
workspace.append(...panes.map((p) => p.el));
pickTarget = panes[0];

function pick(target: Pane): void {
  pickTarget = target;
  picker.click();
}

function goHome(p: Pane = panes[0]): void {
  p.showContent(renderHome({ openFile: () => pick(p), openWelcome: () => openWelcome(p) }));
}

function openWelcome(p: Pane): void {
  p.show({ id: 'welcome', kind: 'md', addedAt: 0, shared: true, ...parseMarkdown(welcomeSource, 'welcome.md') });
  applyFocus();
}

async function openFiles(target: Pane, files: FileList | File[]): Promise<void> {
  const file = [...files][0];
  if (!file) return;
  try {
    target.show(await loadFile(file));
    applyFocus();
  } catch (err) {
    alert((err as Error).message);
  }
}

function applyFocus(): void {
  const on = settings.get().focus;
  panes.forEach((p) => p.setFocus(on));
  app.querySelector('[data-act="focus"]')!.setAttribute('aria-pressed', String(on));
}

app.querySelector('.topbar')!.addEventListener('click', (e) => {
  const act = (e.target as Element).closest<HTMLElement>('[data-act]')?.dataset.act;
  if (act === 'home') goHome();
  if (act === 'open') pick(panes[0]);
  if (act === 'appearance') togglePanel();
  if (act === 'focus') {
    settings.set({ focus: !settings.get().focus });
    applyFocus();
  }
});

picker.addEventListener('change', () => {
  if (picker.files?.length) void openFiles(pickTarget, picker.files);
  picker.value = '';
});

window.addEventListener('resize', () => panes.forEach((p) => p.update()));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') togglePanel(false);
  if (e.key === 'Escape') panes.forEach((p) => p.head.querySelector<HTMLElement>('.outline-pop')?.setAttribute('hidden', ''));
});

goHome();
applyFocus();
