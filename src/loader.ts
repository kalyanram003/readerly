import type { Doc, DocKind } from './types';
import { parseMarkdown } from './parsers/markdown';

const KINDS: Record<string, DocKind> = {
  md: 'md',
  markdown: 'md',
  mdx: 'md',
  txt: 'md',
  docx: 'docx',
  pdf: 'pdf',
};

export const ACCEPT = '.md,.markdown,.mdx,.txt,.docx,.pdf';
const MAX_BYTES = 60 * 1024 * 1024;

export function kindOf(name: string): DocKind | null {
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  return KINDS[ext] ?? null;
}

export function newId(): string {
  return crypto.randomUUID();
}

export async function loadFile(file: File): Promise<Doc> {
  const kind = kindOf(file.name);
  if (!kind) {
    const hint = file.name.toLowerCase().endsWith('.doc') ? ' Old .doc files need to be saved as .docx in Word first.' : ' Try .md, .docx or .pdf.';
    throw new Error(`${file.name} can't be opened here.${hint}`);
  }
  if (file.size > MAX_BYTES) throw new Error(`${file.name} is larger than 60 MB, which is too big to open in the browser.`);
  const base = { id: newId(), kind, addedAt: Date.now() };
  if (kind === 'md') return { ...base, ...parseMarkdown(await file.text(), file.name) };
  const data = await file.arrayBuffer();
  if (kind === 'docx') {
    const { parseDocx } = await import('./parsers/docx');
    return { ...base, ...(await parseDocx(data, file.name).catch(() => fail(file.name, 'Word'))) };
  }
  const { parsePdf } = await import('./parsers/pdf');
  const { title, html } = await parsePdf(data, file.name).catch(() => fail(file.name, 'PDF'));
  return { ...base, title, html, pdfData: data };
}

function fail(name: string, kind: string): never {
  throw new Error(`${name} couldn't be read as a ${kind} file. It may be damaged or password-protected.`);
}
