import { icons } from '../icons';

export interface HomeActions {
  openFile(): void;
  openWelcome(): void;
}

export function renderHome(actions: HomeActions): HTMLElement {
  const el = document.createElement('div');
  el.className = 'home';
  el.innerHTML = `
    <div class="home-hero">
      <h1 class="home-title">Drop a file.<br />Read it properly.</h1>
      <p class="home-lede">Markdown, Word and PDF files, reset on a page made for reading. Everything stays in your browser.</p>
      <div class="home-actions">
        <button class="tool primary big" data-act="open">${icons.open}<span>Open a file</span></button>
        <button class="tool big" data-act="welcome">${icons.pages}<span>Read the guide</span></button>
      </div>
      <p class="home-hint">or drag one anywhere onto this page</p>
    </div>`;
  el.querySelector('[data-act="open"]')!.addEventListener('click', actions.openFile);
  el.querySelector('[data-act="welcome"]')!.addEventListener('click', actions.openWelcome);
  return el;
}
