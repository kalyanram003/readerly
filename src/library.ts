import { get, set, del, createStore } from 'idb-keyval';
import type { Doc, DocKind } from './types';

/** Documents live in IndexedDB on this device; nothing is sent anywhere. */
const store = createStore('mdviewer', 'docs');

export interface Entry {
  id: string;
  title: string;
  kind: DocKind;
  addedAt: number;
  openedAt: number;
  /** Scroll position to restore, 0..1. */
  position: number;
  /** How much of the text has been read, 0..1. */
  read?: number;
}

const INDEX = 'index';

async function readIndex(): Promise<Entry[]> {
  return (await get<Entry[]>(INDEX, store)) ?? [];
}

let queue: Promise<unknown> = Promise.resolve();
/** Serialise index writes so quick successive updates don't overwrite each other. */
function withIndex<T>(fn: (index: Entry[]) => T): Promise<T> {
  const run = queue.then(async () => {
    const index = await readIndex();
    const result = fn(index);
    await set(INDEX, index, store);
    return result;
  });
  queue = run.catch(() => undefined);
  return run;
}

export async function listDocs(): Promise<Entry[]> {
  await queue;
  return (await readIndex()).sort((a, b) => b.openedAt - a.openedAt);
}

export async function saveDoc(doc: Doc): Promise<void> {
  await set(`doc:${doc.id}`, doc, store);
  await withIndex((index) => {
    const now = Date.now();
    const existing = index.find((e) => e.id === doc.id);
    if (existing) Object.assign(existing, { title: doc.title, openedAt: now });
    else index.push({ id: doc.id, title: doc.title, kind: doc.kind, addedAt: doc.addedAt, openedAt: now, position: 0 });
  });
}

export async function getDoc(id: string): Promise<Doc | undefined> {
  return get<Doc>(`doc:${id}`, store);
}

export async function touchDoc(id: string): Promise<number> {
  return withIndex((index) => {
    const e = index.find((x) => x.id === id);
    if (e) e.openedAt = Date.now();
    return e?.position ?? 0;
  });
}

export async function savePosition(id: string, position: number, read: number): Promise<void> {
  await withIndex((index) => {
    const e = index.find((x) => x.id === id);
    if (e) Object.assign(e, { position, read: Math.max(e.read ?? 0, read) });
  });
}

export async function removeDoc(id: string): Promise<void> {
  await del(`doc:${id}`, store);
  await withIndex((index) => {
    const i = index.findIndex((e) => e.id === id);
    if (i >= 0) index.splice(i, 1);
  });
}
