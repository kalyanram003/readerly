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

import { icons } from './icons';
import { Pane } from './reader/pane';
import { renderHome } from './ui/home';
import { ACCEPT, loadFile, newId } from './loader';
import { parseMarkdown } from './parsers/markdown';
import welcomeSource from '../content/welcome.md?raw';

const app = document.getElementById('app')!;
app.innerHTML = `
  <header class="topbar">
    <button class="brand" data-act="home" title="Home">${icons.logo}<span>mdviewer</span></button>
    <button class="tool primary" data-act="open">${icons.open}<span class="label">Open</span></button>
  </header>
  <main class="workspace"></main>
  <input type="file" class="sr-only" accept="${ACCEPT}" multiple tabindex="-1" />`;

const workspace = app.querySelector<HTMLElement>('.workspace')!;
const picker = app.querySelector<HTMLInputElement>('input[type=file]')!;

const pane = new Pane(0, { onFiles: (p, files) => openFiles(p, files) });
workspace.appendChild(pane.el);

function goHome(): void {
  pane.showContent(renderHome({ openFile: () => picker.click(), openWelcome }));
}

function openWelcome(): void {
  pane.show({ id: 'welcome', kind: 'md', addedAt: 0, shared: true, ...parseMarkdown(welcomeSource, 'welcome.md') });
}

async function openFiles(target: Pane, files: FileList | File[]): Promise<void> {
  const file = [...files][0];
  if (!file) return;
  try {
    target.show(await loadFile(file));
  } catch (err) {
    alert((err as Error).message);
  }
}

pane.head.addEventListener('click', (e) => {
  if ((e.target as Element).closest('[data-act="close"]')) goHome();
});
app.querySelector('[data-act="home"]')!.addEventListener('click', goHome);
app.querySelector('[data-act="open"]')!.addEventListener('click', () => picker.click());
picker.addEventListener('change', () => {
  if (picker.files?.length) void openFiles(pane, picker.files);
  picker.value = '';
});

void newId;
goHome();
