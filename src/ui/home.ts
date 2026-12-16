import { icons } from '../icons';
import type { Entry } from '../library';
import type { SharedEntry } from '../shared';
import { readingMinutes } from '../reader/stats';
import { renderShelf } from './shelf';

export interface HomeOptions {
  recent: Entry[];
  shared: SharedEntry[];
  /** Set when the pane is choosing a replacement for an open document. */
  replacing?: string;
  openFile(): void;
  openWelcome(): void;
  openSaved(id: string): void;
  openShared(slug: string): void;
  removeSaved(id: string): void;
  back?(): void;
}

export function renderHome(o: HomeOptions): HTMLElement {
  const el = document.createElement('div');
  el.className = 'home';
  const compact = o.replacing !== undefined || o.recent.length > 0;
  el.classList.toggle('compact', compact);
  const heading = o.replacing !== undefined ? 'Choose what to read here.' : 'Drop a file.<br />Read it properly.';
  el.innerHTML = `
    <div class="home-hero">
      ${o.back ? `<button class="back" type="button"></button>` : ''}
      <h1 class="home-title">${heading}</h1>
      ${compact ? '' : '<p class="home-lede">Markdown, Word and PDF files, reset on a page made for reading. Everything stays in your browser.</p>'}
      <div class="home-actions">
        <button class="tool primary big" data-act="open-file">${icons.open}<span>Open a file</span></button>
        <button class="tool big" data-act="welcome">${icons.pages}<span>Read the guide</span></button>
      </div>
      <p class="home-hint">.md, .docx or .pdf, or drag one onto this side of the page</p>
    </div>`;
  if (o.back) {
    const back = el.querySelector<HTMLButtonElement>('.back')!;
    back.textContent = `Back to ${o.replacing}`;
    back.addEventListener('click', o.back);
  }
  el.querySelector('[data-act="open-file"]')!.addEventListener('click', o.openFile);
  el.querySelector('[data-act="welcome"]')!.addEventListener('click', o.openWelcome);

  if (o.recent.length) {
    const section = document.createElement('section');
    section.className = 'home-section';
    section.innerHTML = `<h2>On this device</h2>`;
    section.appendChild(renderShelf(o.recent, { open: o.openSaved, remove: o.removeSaved }));
    el.appendChild(section);
  }
  if (o.shared.length) {
    const section = document.createElement('section');
    section.className = 'home-section';
    section.innerHTML = `<h2>Shared on this site</h2><ul class="shelf"></ul>`;
    const list = section.querySelector('ul')!;
    for (const e of o.shared) {
      const li = document.createElement('li');
      li.innerHTML = `<button class="shelf-open" type="button"><span class="shelf-kind">Markdown</span><span class="shelf-title"></span><span class="shelf-meta">${readingMinutes(e.words)} min read</span></button>`;
      li.querySelector('.shelf-title')!.textContent = e.title;
      li.querySelector('button')!.addEventListener('click', () => o.openShared(e.slug));
      list.appendChild(li);
    }
    el.appendChild(section);
  }
  return el;
}
