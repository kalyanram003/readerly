import mammoth from 'mammoth';
import type { ParsedDoc } from '../types';
import { sanitize, fileBaseName } from './sanitize';

/** Word heading styles shift down one level so a Title can own the h1. */
const STYLE_MAP = [
  "p[style-name='Title'] => h1:fresh",
  "p[style-name='Subtitle'] => p.lead:fresh",
  "p[style-name='Heading 1'] => h2:fresh",
  "p[style-name='Heading 2'] => h3:fresh",
  "p[style-name='Heading 3'] => h4:fresh",
  "p[style-name='Heading 4'] => h5:fresh",
  "p[style-name='Quote'] => blockquote > p:fresh",
  "p[style-name='Intense Quote'] => blockquote > p:fresh",
  "r[style-name='Code'] => code",
];

export async function parseDocx(data: ArrayBuffer, fileName: string): Promise<ParsedDoc> {
  // The browser build reads `arrayBuffer`; the Node build (used by tests) reads `buffer`.
  const input = { arrayBuffer: data, buffer: data } as unknown as { arrayBuffer: ArrayBuffer };
  const { value } = await mammoth.convertToHtml(input, { styleMap: STYLE_MAP });
  let html = value;
  // No Title style: promote the first heading so the page still opens with one.
  if (!/<h1[\s>]/.test(html)) {
    const m = html.match(/<h2([^>]*)>(.*?)<\/h2>/);
    if (m && html.indexOf(m[0]) < 400) html = html.replace(m[0], `<h1${m[1]}>${m[2]}</h1>`);
  }
  const clean = sanitize(html);
  const tmp = document.createElement('div');
  tmp.innerHTML = clean;
  const h1 = tmp.querySelector('h1')?.textContent?.trim();
  return { title: h1 || fileBaseName(fileName), html: clean };
}
