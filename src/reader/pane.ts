import type { Doc } from '../types';
import { icons } from '../icons';
import { enhance } from './enhance';

export interface PaneHandlers {
  onFiles(pane: Pane, files: FileList | File[]): void;
}

export class Pane {
  readonly el: HTMLElement;
  readonly head: HTMLElement;
  readonly scroller: HTMLElement;
  readonly grid: HTMLElement;
  article: HTMLElement;
  doc: Doc | null = null;

  constructor(
    readonly index: number,
    private handlers: PaneHandlers,
  ) {
    this.el = document.createElement('section');
    this.el.className = 'pane';
    this.el.setAttribute('aria-label', `Reading pane ${index + 1}`);
    this.el.innerHTML = `
      <header class="pane-head"></header>
      <div class="pane-scroll"><div class="pane-grid"><article class="prose"></article></div></div>`;
    this.head = this.el.querySelector('.pane-head')!;
    this.scroller = this.el.querySelector('.pane-scroll')!;
    this.grid = this.el.querySelector('.pane-grid')!;
    this.article = this.el.querySelector('.prose')!;
    this.bindDrop();
  }

  private bindDrop(): void {
    let depth = 0;
    this.el.addEventListener('dragenter', (e) => {
      if (!e.dataTransfer?.types.includes('Files')) return;
      depth++;
      this.el.classList.add('drop-target');
    });
    this.el.addEventListener('dragleave', () => {
      if (--depth <= 0) {
        depth = 0;
        this.el.classList.remove('drop-target');
      }
    });
    this.el.addEventListener('dragover', (e) => e.preventDefault());
    this.el.addEventListener('drop', (e) => {
      e.preventDefault();
      depth = 0;
      this.el.classList.remove('drop-target');
      if (e.dataTransfer?.files.length) this.handlers.onFiles(this, e.dataTransfer.files);
    });
  }

  /** Replace whatever the pane shows with arbitrary content (home screen). */
  showContent(node: HTMLElement): void {
    this.doc = null;
    this.el.classList.remove('has-doc');
    this.head.innerHTML = '';
    this.grid.replaceChildren(node);
    this.scroller.scrollTop = 0;
  }

  show(doc: Doc): void {
    this.doc = doc;
    this.el.classList.add('has-doc');
    this.article = document.createElement('article');
    this.article.className = 'prose';
    this.article.innerHTML = doc.html;
    this.grid.replaceChildren(this.article);
    this.head.innerHTML = `<span class="pane-title"></span>
      <button class="tool" data-act="close" title="Close document">${icons.close}<span class="sr-only">Close</span></button>`;
    this.head.querySelector('.pane-title')!.textContent = doc.title;
    enhance(this.article);
    this.scroller.scrollTop = 0;
  }
}
