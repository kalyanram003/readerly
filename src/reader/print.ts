import type { Pane } from './pane';

/**
 * Printing uses the browser's own engine, so "Save as PDF" in the print
 * dialog gives a real PDF with selectable text and working links. Only the
 * chosen pane is printed; print.css lays it out for paper.
 */
let target: Pane | null = null;
let savedTitle = '';

function prepare(pane: Pane): void {
  target = pane;
  pane.el.classList.add('print-target');
  document.body.classList.add('printing');
  // The browser suggests the page title as the PDF file name.
  savedTitle = document.title;
  if (pane.doc) document.title = pane.doc.title;
  // Diagrams and lazy images must be ready before the snapshot is taken.
  pane.article.querySelectorAll('img[loading="lazy"]').forEach((img) => img.removeAttribute('loading'));
}

function cleanup(): void {
  target?.el.classList.remove('print-target');
  document.body.classList.remove('printing');
  if (savedTitle) document.title = savedTitle;
  target = null;
  savedTitle = '';
}

export function printPane(pane: Pane): void {
  if (!pane.doc) return;
  prepare(pane);
  window.print();
}

/** Also handle Ctrl/Cmd+P and the browser menu: print whichever pane is active. */
export function installPrintHooks(getActive: () => Pane | null): void {
  window.addEventListener('beforeprint', () => {
    if (target) return;
    const pane = getActive();
    if (pane?.doc) prepare(pane);
  });
  window.addEventListener('afterprint', cleanup);
}
