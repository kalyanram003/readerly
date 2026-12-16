import type { Doc } from '../types';
import { icons } from '../icons';
import { enhance } from './enhance';
import { buildOutline, renderOutline, type Section } from './outline';
import { countWords, readingMinutes, formatLeft } from './stats';

export interface PaneHandlers {
  onFiles(pane: Pane, files: FileList | File[]): void;
  onClose(pane: Pane): void;
  onReplace(pane: Pane): void;
  onScroll?(pane: Pane): void;
  onCopyLink?(pane: Pane): void;
  onPrint?(pane: Pane): void;
  onToggleOutline?(pane: Pane): void;
}

export class Pane {
  readonly el: HTMLElement;
  readonly head: HTMLElement;
  readonly scroller: HTMLElement;
  readonly grid: HTMLElement;
  article: HTMLElement;
  doc: Doc | null = null;

  private sections: Section[] = [];
  private minutes = 1;
  private rail: HTMLElement | null = null;
  private outlineOpen = true;
  private frame = 0;
  private current = '';
  /** Share of the text read so far, 0..1. */
  progress = 0;
  /** Set while another pane drives our scroll, so we don't echo it back. */
  silent = false;

  constructor(
    readonly index: number,
    private handlers: PaneHandlers,
  ) {
    this.el = document.createElement('section');
    this.el.className = 'pane';
    this.el.setAttribute('aria-label', `Reading pane ${index + 1}`);
    this.el.innerHTML = `
      <header class="pane-head"></header>
      <div class="pane-scroll" tabindex="-1"><div class="pane-grid"><article class="prose"></article></div></div>`;
    this.head = this.el.querySelector('.pane-head')!;
    this.scroller = this.el.querySelector('.pane-scroll')!;
    this.grid = this.el.querySelector('.pane-grid')!;
    this.article = this.el.querySelector('.prose')!;
    this.bindDrop();
    this.scroller.addEventListener('scroll', () => this.onScroll(), { passive: true });
    this.head.addEventListener('click', (e) => this.onHeadClick(e));
    this.grid.addEventListener('click', (e) => this.onLinkClick(e));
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
      e.stopPropagation();
      depth = 0;
      this.el.classList.remove('drop-target');
      if (e.dataTransfer?.files.length) this.handlers.onFiles(this, e.dataTransfer.files);
    });
  }

  /** Replace whatever the pane shows with arbitrary content (home screen). */
  showContent(node: HTMLElement): void {
    this.resetPages();
    this.doc = null;
    this.sections = [];
    this.rail = null;
    this.el.classList.remove('has-doc');
    this.el.classList.add('is-home');
    this.head.innerHTML = '';
    this.grid.replaceChildren(node);
    this.scroller.scrollTop = 0;
  }

  show(doc: Doc): void {
    this.resetPages();
    this.doc = doc;
    this.el.classList.add('has-doc');
    this.el.classList.remove('is-home');
    this.article = document.createElement('article');
    this.article.className = 'prose';
    this.article.innerHTML = doc.html;
    this.sections = buildOutline(this.article);
    this.minutes = readingMinutes(countWords(this.article.textContent ?? ''));

    this.rail = null;
    const nodes: HTMLElement[] = [this.article];
    if (this.sections.length > 1) {
      this.rail = document.createElement('aside');
      this.rail.className = 'rail';
      this.rail.innerHTML = `
        <div class="rail-head">
          <span class="rail-label">Contents</span>
          <button class="rail-toggle" type="button" data-act="outline"></button>
        </div>
        <div class="thread"><span></span></div>`;
      this.rail.appendChild(renderOutline(this.sections));
      this.setOutline(this.outlineOpen);
      nodes.unshift(this.rail);
    }
    this.grid.replaceChildren(...nodes);
    this.renderHead();
    enhance(this.article);
    this.current = '';
    this.scroller.scrollTop = 0;
    this.update();
  }

  private renderHead(): void {
    const doc = this.doc!;
    const contents = this.sections.length > 1
      ? `<button class="tool contents-btn" data-act="contents" aria-expanded="false" title="Contents">${icons.contents}<span class="sr-only">Contents</span></button>`
      : '';
    this.head.innerHTML = `
      ${contents}
      <span class="pane-title"></span>
      <span class="pane-meta"></span>
      ${doc.kind === 'pdf' && doc.pdfData ? `<button class="tool" data-act="pages" aria-pressed="false" title="Switch between the reading view and the original PDF pages">${icons.pages}<span class="label">Pages</span></button>` : ''}
      ${doc.shared ? `<button class="tool" data-act="link" title="Copy a link anyone can open">${icons.link}<span class="label">Copy link</span></button>` : ''}
      <button class="tool" data-act="print" title="Print, or save as a PDF">${icons.print}<span class="label">Print / PDF</span></button>
      <button class="tool" data-act="replace" title="Open a different file in this pane">${icons.replace}<span class="label">Replace</span></button>
      <button class="tool" data-act="close" title="Close document">${icons.close}<span class="sr-only">Close</span></button>
      <div class="progress" role="progressbar" aria-label="Reading progress" aria-valuemin="0" aria-valuemax="100"><span></span></div>`;
    this.head.querySelector('.pane-title')!.textContent = doc.title;
    if (this.sections.length > 1) {
      const pop = renderOutline(this.sections);
      pop.classList.add('outline-pop');
      pop.hidden = true;
      this.head.appendChild(pop);
    }
  }

  private onHeadClick(e: Event): void {
    const target = e.target as Element;
    const act = target.closest<HTMLElement>('[data-act]')?.dataset.act;
    if (act === 'close') this.handlers.onClose(this);
    if (act === 'replace') this.handlers.onReplace(this);
    if (act === 'contents') this.togglePop();
    if (act === 'pages') void this.togglePages();
    if (act === 'link') this.handlers.onCopyLink?.(this);
    if (act === 'print') this.handlers.onPrint?.(this);
    const link = target.closest<HTMLAnchorElement>('.outline-pop a');
    if (link) {
      e.preventDefault();
      this.togglePop(false);
      this.scrollToId(link.dataset.id!);
    }
  }

  private pagesView: HTMLElement | null = null;

  /** PDFs only: swap the reflowed text for the original pages and back. */
  private async togglePages(): Promise<void> {
    const btn = this.head.querySelector<HTMLElement>('[data-act="pages"]');
    if (!this.doc?.pdfData || !btn) return;
    if (this.pagesView) {
      this.pagesView.remove();
      this.pagesView = null;
      this.grid.hidden = false;
      btn.setAttribute('aria-pressed', 'false');
      this.update();
      return;
    }
    btn.setAttribute('aria-pressed', 'true');
    this.grid.hidden = true;
    this.pagesView = document.createElement('div');
    this.pagesView.className = 'pdf-pages';
    this.scroller.appendChild(this.pagesView);
    this.scroller.scrollTop = 0;
    const { renderPdfPages } = await import('../parsers/pdf');
    await renderPdfPages(this.doc.pdfData, this.pagesView);
  }

  private resetPages(): void {
    this.pagesView?.remove();
    this.pagesView = null;
    this.grid.hidden = false;
  }

  private togglePop(force?: boolean): void {
    const pop = this.head.querySelector<HTMLElement>('.outline-pop');
    const btn = this.head.querySelector<HTMLElement>('[data-act="contents"]');
    if (!pop || !btn) return;
    const open = force ?? pop.hidden;
    pop.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
  }

  /** In-document links (outline, footnotes) scroll this pane instead of changing the URL. */
  /** Open or fold the margin outline. Folded, it leaves a slim strip with the progress thread. */
  setOutline(open: boolean): void {
    this.outlineOpen = open;
    if (!this.rail) return;
    this.rail.classList.toggle('collapsed', !open);
    const btn = this.rail.querySelector<HTMLButtonElement>('.rail-toggle')!;
    btn.innerHTML = open ? icons.collapse : icons.expand;
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Hide contents' : 'Show contents');
    btn.title = open ? 'Hide contents (O)' : 'Show contents (O)';
    this.rail.querySelector('.outline')?.toggleAttribute('inert', !open);
  }

  private onLinkClick(e: Event): void {
    const target = e.target as Element;
    // Folded rail: the toggle, or anywhere on the strip, brings the outline back.
    if (target.closest('[data-act="outline"]') || target.closest('.rail.collapsed')) {
      this.handlers.onToggleOutline?.(this);
      return;
    }
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    this.scrollToId(decodeURIComponent(a.getAttribute('href')!.slice(1)));
  }

  scrollToId(id: string): void {
    const el = this.article.querySelector<HTMLElement>(`[id="${CSS.escape(id)}"]`);
    if (!el) return;
    const top = el.getBoundingClientRect().top - this.scroller.getBoundingClientRect().top + this.scroller.scrollTop;
    this.scroller.scrollTo({ top: top - 24 });
  }

  get ratio(): number {
    const max = this.scroller.scrollHeight - this.scroller.clientHeight;
    return max > 0 ? Math.min(1, this.scroller.scrollTop / max) : 1;
  }

  set ratio(r: number) {
    const max = this.scroller.scrollHeight - this.scroller.clientHeight;
    this.scroller.scrollTo({ top: r * max, behavior: 'instant' });
  }

  private onScroll(): void {
    if (!this.silent) this.handlers.onScroll?.(this);
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => this.update());
  }

  /** Progress bar, time left, active outline entry and focus block. */
  update(): void {
    if (!this.doc) return;
    // The article ends well above the bottom padding, so measure against the article itself.
    const box = this.scroller.getBoundingClientRect();
    const art = this.article.getBoundingClientRect();
    const span = art.height - box.height * 0.6;
    const progress = span > 0 ? Math.min(1, Math.max(0, (box.top + box.height * 0.4 - art.top) / span)) : 1;
    this.progress = progress;

    const bar = this.head.querySelector<HTMLElement>('.progress');
    bar?.querySelector('span')?.style.setProperty('transform', `scaleX(${progress})`);
    bar?.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
    const meta = this.head.querySelector('.pane-meta');
    if (meta) meta.textContent = formatLeft(this.minutes, progress);
    this.rail?.querySelector<HTMLElement>('.thread span')?.style.setProperty('transform', `scaleY(${progress})`);

    // Current section: the last heading above the upper third of the view.
    const line = box.top + box.height * 0.33;
    let id = this.sections[0]?.id ?? '';
    for (const s of this.sections) {
      if (s.el.getBoundingClientRect().top <= line) id = s.id;
      else break;
    }
    if (id !== this.current) {
      this.current = id;
      this.el.querySelectorAll('.outline a').forEach((a) => {
        const on = (a as HTMLElement).dataset.id === id;
        a.classList.toggle('active', on);
        if (on) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    }

    if (this.el.classList.contains('focus')) this.markFocus(box.top + box.height * 0.42);
  }

  private markFocus(y: number): void {
    let best: Element | null = null;
    for (const child of this.article.children) {
      const r = child.getBoundingClientRect();
      if (r.top <= y && r.bottom >= y) {
        best = child;
        break;
      }
      if (r.top > y) {
        best ??= child;
        break;
      }
      best = child;
    }
    this.article.querySelector(':scope > .is-current')?.classList.remove('is-current');
    best?.classList.add('is-current');
  }

  setFocus(on: boolean): void {
    this.el.classList.toggle('focus', on);
    if (!on) this.article.querySelector(':scope > .is-current')?.classList.remove('is-current');
    this.update();
  }
}
