import type { Doc } from './types';
import { parseMarkdown } from './parsers/markdown';

/**
 * Markdown files in /content ship with the site, so anyone with the link can
 * read them. Add a file there and push; it shows up on the home screen.
 */
const files = import.meta.glob('/content/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

export interface SharedEntry {
  slug: string;
  title: string;
  words: number;
}

const cache = new Map<string, Doc>();

function slugOf(path: string): string {
  return path.split('/').pop()!.replace(/\.md$/, '');
}

export const GUIDE = 'welcome';

export function sharedDoc(slug: string): Doc | null {
  const source = files[`/content/${slug}.md`];
  if (source === undefined) return null;
  if (!cache.has(slug)) {
    cache.set(slug, { id: `shared:${slug}`, kind: 'md', addedAt: 0, shared: true, ...parseMarkdown(source, `${slug}.md`) });
  }
  return cache.get(slug)!;
}

export function listShared(): SharedEntry[] {
  return Object.entries(files)
    .map(([path, source]) => {
      const slug = slugOf(path);
      return { slug, title: sharedDoc(slug)!.title, words: source.split(/\s+/).length };
    })
    .filter((e) => e.slug !== GUIDE)
    .sort((a, b) => a.title.localeCompare(b.title));
}

export function slugFromHash(hash: string): string | null {
  const m = hash.match(/^#\/read\/([\w.-]+)$/);
  return m ? decodeURIComponent(m[1]) : null;
}

export function linkFor(slug: string): string {
  return `${location.origin}${location.pathname}#/read/${encodeURIComponent(slug)}`;
}
