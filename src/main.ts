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
import './styles/print.css';

import { icons } from './icons';
import { Pane } from './reader/pane';
import { renderHome } from './ui/home';
import { ACCEPT, loadFile } from './loader';
import { settings } from './settings';
import { applyAppearance } from './themes';
import { createAppearancePanel } from './ui/appearance';
import { listDocs, saveDoc, getDoc, touchDoc, savePosition, removeDoc } from './library';
import type { Doc } from './types';
import { printPane, installPrintHooks } from './reader/print';
import { sharedDoc, listShared, slugFromHash, linkFor, GUIDE } from './shared';

const app = document.getElementById('app')!;
app.innerHTML = `
  <header class="topbar">
    <button class="brand" data-act="home" title="Home">${icons.logo}<span>Readerly</span></button>
    <button class="tool" data-act="sync" aria-pressed="false" hidden title="Scroll both sides together">${icons.link}<span class="label">Link scroll</span></button>
    <button class="tool" data-act="split" aria-pressed="false" title="Read two documents side by side">${icons.split}<span class="label">Split</span></button>
    <button class="tool" data-act="appearance" aria-expanded="false" aria-controls="appearance" title="Theme, typeface and size">${icons.type}<span class="label">Appearance</span></button>
    <button class="tool" data-act="focus" aria-pressed="false" title="Dim everything but the paragraph you're reading">${icons.focus}<span class="label">Focus</span></button>
    <button class="tool primary" data-act="open">${icons.open}<span class="label">Open</span></button>
  </header>
  <main class="workspace"></main>
  <div class="toast" role="status" aria-live="polite"></div>
  <input type="file" class="sr-only" accept="${ACCEPT}" multiple tabindex="-1" aria-hidden="true" />`;

const workspace = app.querySelector<HTMLElement>('.workspace')!;
const picker = app.querySelector<HTMLInputElement>('input[type=file]')!;
const toastEl = app.querySelector<HTMLElement>('.toast')!;
const button = (act: string) => app.querySelector<HTMLElement>(`.topbar [data-act="${act}"]`)!;

const panel = createAppearancePanel();
app.appendChild(panel);
settings.subscribe(applyAppearance);

// ---------- panes ----------
const SESSION = 'readerly:session';
const saveTimers = new WeakMap<Pane, number>();

const handlers = {
  onFiles: (p: Pane, files: FileList | File[]) => void openFiles(p, files),
  onClose: (p: Pane) => void showHome(p),
  onReplace: (p: Pane) => void showHome(p, true),
  onCopyLink: (p: Pane) => void copyLink(p),
  onPrint: (p: Pane) => printPane(p),
  onToggleOutline: () => toggleOutline(),
  onScroll: (p: Pane) => {
    syncScroll(p);
    rememberPosition(p);
  },
};

const panes: Pane[] = [];
let active: Pane;

function addPane(): Pane {
  const p = new Pane(panes.length, handlers);
  p.setOutline(settings.get().outline);
  p.el.addEventListener('pointerdown', () => (active = p));
  p.el.addEventListener('focusin', () => (active = p));
  panes.push(p);
  workspace.appendChild(p.el);
  return p;
}

active = addPane();

function openShared(p: Pane, slug: string): void {
  const doc = sharedDoc(slug);
  if (!doc) return toast(`There is no shared document called “${slug}”.`);
  display(p, doc);
}

async function copyLink(p: Pane): Promise<void> {
  const slug = p.doc?.id.replace(/^shared:/, '');
  if (!slug) return;
  try {
    await navigator.clipboard.writeText(linkFor(slug));
    toast('Link copied. Anyone with it can read this document.');
  } catch {
    toast(linkFor(slug));
  }
}

async function showHome(p: Pane, replacing = false): Promise<void> {
  const current = p.doc;
  const recent = await listDocs();
  p.silent = true;
  setTimeout(() => (p.silent = false), 150);
  p.showContent(
    renderHome({
      recent,
      shared: listShared(),
      replacing: replacing && current ? current.title : undefined,
      back: replacing && current ? () => display(p, current) : undefined,
      openFile: () => pick(p),
      openWelcome: () => openShared(p, GUIDE),
      openShared: (slug) => openShared(p, slug),
      openSaved: (id) => void openSaved(p, id),
      removeSaved: async (id) => {
        await removeDoc(id);
        panes.forEach((other) => other.doc?.id === id && void showHome(other));
        if (!p.doc) void showHome(p, replacing);
      },
    }),
  );
  if (!replacing) saveSession();
}

/** Show a document; its own scroll jumps must not drag a linked pane along. */
function display(p: Pane, doc: Doc, position = 0): void {
  p.silent = true;
  p.show(doc);
  p.setFocus(settings.get().focus);
  requestAnimationFrame(() => {
    if (position > 0) p.ratio = position;
    setTimeout(() => (p.silent = false), 150);
  });
  saveSession();
}

async function openSaved(p: Pane, id: string): Promise<void> {
  const doc = await getDoc(id);
  if (!doc) return toast('That document is no longer on this device.');
  display(p, doc, await touchDoc(id));
}

async function openFiles(target: Pane, files: FileList | File[]): Promise<void> {
  const list = [...files];
  // Two files dropped while split: one on each side.
  const targets = list.length > 1 && panes.length > 1 ? [target, ...panes.filter((p) => p !== target)] : [target];
  for (const [i, file] of list.entries()) {
    try {
      if (list.length > 1 || file.size > 2_000_000) toast(`Opening ${file.name}`);
      const doc = await loadFile(file);
      await saveDoc(doc).catch(() => toast('This browser would not save the file, so it will be gone after a reload.'));
      if (i < targets.length) display(targets[i], doc);
    } catch (err) {
      toast((err as Error).message);
    }
  }
  if (list.length > targets.length) toast(`Saved ${list.length - targets.length} more to your device. Find them on the home screen.`);
}

function pick(target: Pane): void {
  active = target;
  picker.click();
}

picker.addEventListener('change', () => {
  if (picker.files?.length) void openFiles(active, picker.files);
  picker.value = '';
});

// ---------- reading position & session ----------
function rememberPosition(p: Pane): void {
  const doc = p.doc;
  if (!doc || doc.shared) return;
  clearTimeout(saveTimers.get(p));
  saveTimers.set(p, window.setTimeout(() => void savePosition(doc.id, p.ratio, p.progress), 600));
}

function saveSession(): void {
  localStorage.setItem(SESSION, JSON.stringify(panes.map((p) => p.doc?.id ?? '')));
  // Keep the address bar pointing at a shared document so it can be copied as-is.
  const first = panes[0].doc;
  const hash = first?.shared ? `#/read/${first.id.replace(/^shared:/, '')}` : '';
  if (location.hash !== hash) history.replaceState(null, '', hash || location.pathname + location.search);
}

async function restoreSession(): Promise<void> {
  let ids: string[] = [];
  try {
    ids = JSON.parse(localStorage.getItem(SESSION) ?? '[]');
  } catch {
    /* start fresh */
  }
  if (settings.get().split) setSplit(true, false);
  const entries = await listDocs();
  // A shared link wins over whatever was open last time.
  const linked = slugFromHash(location.hash);
  if (linked && sharedDoc(linked)) ids[0] = `shared:${linked}`;
  else if (linked) toast(`There is no shared document called “${linked}”.`);
  for (const [i, p] of panes.entries()) {
    const id = ids[i];
    if (id?.startsWith('shared:') && sharedDoc(id.slice(7))) openShared(p, id.slice(7));
    else if (id && entries.some((e) => e.id === id)) await openSaved(p, id);
    else await showHome(p);
  }
}

// ---------- split & linked scrolling ----------
function setSplit(on: boolean, save = true): void {
  if (on && panes.length === 1) void showHome(addPane());
  if (!on && panes.length > 1) {
    const p = panes.pop()!;
    p.el.remove();
    if (active === p) active = panes[0];
  }
  workspace.classList.toggle('split', on);
  button('split').setAttribute('aria-pressed', String(on));
  button('sync').hidden = !on;
  button('sync').setAttribute('aria-pressed', String(settings.get().syncScroll));
  if (save) settings.set({ split: on });
  panes.forEach((p) => p.update());
  saveSession();
}

function syncScroll(source: Pane): void {
  if (!settings.get().syncScroll || panes.length < 2 || !source.doc) return;
  for (const other of panes) {
    if (other === source || !other.doc) continue;
    other.silent = true;
    other.ratio = source.ratio;
    requestAnimationFrame(() => (other.silent = false));
  }
}

// ---------- top bar ----------
function togglePanel(force?: boolean): void {
  const open = force ?? panel.hidden;
  panel.hidden = !open;
  button('appearance').setAttribute('aria-expanded', String(open));
}

function applyOutline(): void {
  panes.forEach((p) => p.setOutline(settings.get().outline));
}

function toggleOutline(): void {
  settings.set({ outline: !settings.get().outline });
  applyOutline();
}

function applyFocus(): void {
  const on = settings.get().focus;
  panes.forEach((p) => p.setFocus(on));
  button('focus').setAttribute('aria-pressed', String(on));
}

app.querySelector('.topbar')!.addEventListener('click', (e) => {
  const act = (e.target as Element).closest<HTMLElement>('[data-act]')?.dataset.act;
  if (act === 'home') void showHome(active);
  if (act === 'open') pick(active);
  if (act === 'appearance') togglePanel();
  if (act === 'split') setSplit(panes.length === 1);
  if (act === 'sync') {
    settings.set({ syncScroll: !settings.get().syncScroll });
    button('sync').setAttribute('aria-pressed', String(settings.get().syncScroll));
  }
  if (act === 'focus') {
    settings.set({ focus: !settings.get().focus });
    applyFocus();
  }
});

document.addEventListener('pointerdown', (e) => {
  const t = e.target as Element;
  if (!panel.hidden && !panel.contains(t) && !t.closest('[data-act="appearance"]')) togglePanel(false);
});

document.addEventListener('keydown', (e) => {
  // O folds or opens the outline, unless the user is typing somewhere.
  const typing = (e.target as Element).closest('input, textarea, select, [contenteditable]');
  if (e.key.toLowerCase() === 'o' && !e.ctrlKey && !e.metaKey && !e.altKey && !typing) {
    toggleOutline();
    return;
  }
  if (e.key !== 'Escape') return;
  togglePanel(false);
  panes.forEach((p) => p.head.querySelector<HTMLElement>('.outline-pop')?.setAttribute('hidden', ''));
});

installPrintHooks(() => (active?.doc ? active : (panes.find((p) => p.doc) ?? null)));

window.addEventListener('hashchange', () => {
  const slug = slugFromHash(location.hash);
  if (slug) openShared(panes[0], slug);
});

window.addEventListener('resize', () => panes.forEach((p) => p.update()));

// Dropping outside any pane (e.g. on the top bar) still opens the file.
window.addEventListener('dragover', (e) => e.preventDefault());
window.addEventListener('drop', (e) => {
  e.preventDefault();
  if (e.dataTransfer?.files.length) void openFiles(active, e.dataTransfer.files);
});

let toastTimer = 0;
function toast(message: string): void {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), 4200);
}

void restoreSession().then(applyFocus);
