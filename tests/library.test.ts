import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { saveDoc, listDocs, getDoc, savePosition, touchDoc, removeDoc } from '../src/library';
import type { Doc } from '../src/types';

const doc = (id: string, title = id): Doc => ({ id, title, kind: 'md', html: `<p>${title}</p>`, addedAt: 1 });

describe('library', () => {
  it('saves documents and lists the most recently opened first', async () => {
    await saveDoc(doc('a'));
    await new Promise((r) => setTimeout(r, 5));
    await saveDoc(doc('b'));
    expect((await listDocs()).map((e) => e.id).slice(0, 2)).toEqual(['b', 'a']);
    expect((await getDoc('a'))?.html).toBe('<p>a</p>');
  });

  it('remembers the reading position and keeps the furthest read share', async () => {
    await saveDoc(doc('c'));
    await savePosition('c', 0.5, 0.6);
    await savePosition('c', 0.2, 0.3);
    const entry = (await listDocs()).find((e) => e.id === 'c')!;
    expect(entry.position).toBe(0.2);
    expect(entry.read).toBe(0.6);
    expect(await touchDoc('c')).toBe(0.2);
  });

  it('does not lose entries when many writes happen at once', async () => {
    await Promise.all(['x1', 'x2', 'x3', 'x4'].map((id) => saveDoc(doc(id))));
    const ids = (await listDocs()).map((e) => e.id);
    expect(ids).toEqual(expect.arrayContaining(['x1', 'x2', 'x3', 'x4']));
  });

  it('removes a document and its index entry', async () => {
    await saveDoc(doc('d'));
    await removeDoc('d');
    expect(await getDoc('d')).toBeUndefined();
    expect((await listDocs()).some((e) => e.id === 'd')).toBe(false);
  });
});
