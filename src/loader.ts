import type { Doc, DocKind } from './types';
import { parseMarkdown } from './parsers/markdown';

const KINDS: Record<string, DocKind> = {
  md: 'md',
  markdown: 'md',
  mdx: 'md',
  txt: 'md',
};

export const ACCEPT = '.md,.markdown,.mdx,.txt';

export function kindOf(name: string): DocKind | null {
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  return KINDS[ext] ?? null;
}

export function newId(): string {
  return crypto.randomUUID();
}

export async function loadFile(file: File): Promise<Doc> {
  const kind = kindOf(file.name);
  if (!kind) throw new Error(`${file.name} isn't a file type mdviewer can open. Try .md, .docx or .pdf.`);
  const parsed = parseMarkdown(await file.text(), file.name);
  return { id: newId(), kind, addedAt: Date.now(), ...parsed };
}
