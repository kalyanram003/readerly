import type { ParsedDoc } from '../types';
import { fileBaseName } from './sanitize';
import { reflowPages, type TextItem } from './reflow';

type PdfJs = typeof import('pdfjs-dist');
let pdfjs: Promise<PdfJs> | null = null;

/** pdf.js is large, so it loads only when a PDF is opened. */
function loadPdfJs(): Promise<PdfJs> {
  pdfjs ??= Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]).then(([lib, worker]) => {
    lib.GlobalWorkerOptions.workerSrc = worker.default;
    return lib;
  });
  return pdfjs;
}

async function open(data: ArrayBuffer) {
  const lib = await loadPdfJs();
  // pdf.js takes ownership of the buffer it is given, so hand it a copy.
  const task = lib.getDocument({ data: new Uint8Array(data.slice(0)) });
  const doc = await task.promise;
  return { doc, close: () => void task.destroy() };
}

export async function parsePdf(data: ArrayBuffer, fileName: string): Promise<ParsedDoc & { pages: number }> {
  const { doc, close } = await open(data);
  const pages: TextItem[][] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const content = await page.getTextContent();
    const items: TextItem[] = [];
    for (const it of content.items) {
      if (!('str' in it)) continue;
      const [a, b, , , x, y] = it.transform as number[];
      items.push({ str: it.str, x, y, size: Math.hypot(a, b) || it.height, w: it.width });
    }
    pages.push(items);
  }
  const meta = await doc.getMetadata().catch(() => null);
  const metaTitle = (meta?.info as { Title?: string } | undefined)?.Title?.trim();
  const numPages = doc.numPages;
  close();

  const { title, html } = reflowPages(pages);
  const body = html
    ? html
    : `<div class="markdown-alert markdown-alert-note"><p class="markdown-alert-title">No readable text</p>
       <p>This PDF looks like scanned images, so there is no text to reflow. Use <strong>Pages</strong> above to read the original.</p></div>`;
  return { title: title || metaTitle || fileBaseName(fileName), html: body, pages: numPages };
}

/** Draw the original pages as images, sized to the container, for the "Pages" view. */
export async function renderPdfPages(data: ArrayBuffer, into: HTMLElement): Promise<void> {
  const { doc, close } = await open(data);
  const width = Math.min(into.clientWidth || 800, 1100);
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  for (let n = 1; n <= doc.numPages; n++) {
    if (!into.isConnected) break;
    const page = await doc.getPage(n);
    const base = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: (width / base.width) * ratio });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    canvas.style.width = `${viewport.width / ratio}px`;
    canvas.setAttribute('aria-label', `Page ${n}`);
    canvas.setAttribute('role', 'img');
    into.appendChild(canvas);
    await page.render({ canvas, viewport }).promise;
  }
  close();
}
