/**
 * Rebuild readable structure from positioned PDF text. PDFs only store glyph
 * positions, so headings, paragraphs and lists are inferred from font size,
 * vertical gaps and bullet markers. Pure function: easy to test.
 */
export interface TextItem {
  str: string;
  x: number;
  y: number;
  size: number;
  /** Rendered width, when known; used to decide whether to insert a space. */
  w?: number;
}

interface Line {
  text: string;
  y: number;
  size: number;
  page: number;
}

const BULLET = /^\s*([•◦▪●○■▸►–\-*·])\s+/;
const ORDERED = /^\s*(\d{1,3}|[a-z])[.)]\s+/;
const PAGE_NUM = /^(page\s*)?\d+(\s*(of|\/)\s*\d+)?$/i;

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function toLines(items: TextItem[], page: number): Line[] {
  const sorted = items.filter((i) => i.str.trim() !== '' || i.str === ' ').sort((a, b) => b.y - a.y || a.x - b.x);
  const rows: TextItem[][] = [];
  for (const it of sorted) {
    const row = rows[rows.length - 1];
    if (row && Math.abs(row[0].y - it.y) < Math.max(row[0].size, it.size) * 0.5) row.push(it);
    else rows.push([it]);
  }
  return rows
    .map((row) => {
      row.sort((a, b) => a.x - b.x);
      let text = '';
      let end = -Infinity;
      for (const it of row) {
        const touching = it.w !== undefined && end > -Infinity && it.x - end < it.size * 0.15;
        if (text && !touching && !text.endsWith(' ') && !it.str.startsWith(' ')) text += ' ';
        text += it.str;
        end = it.w !== undefined ? it.x + it.w : -Infinity;
      }
      const size = Math.max(...row.map((r) => r.size));
      return { text: text.replace(/\s+/g, ' ').trim(), y: row[0].y, size, page };
    })
    .filter((l) => l.text);
}

/** Lines that repeat at the top or bottom of most pages are running heads/feet. */
function stripRunning(pages: Line[][]): Line[][] {
  const norm = (t: string) => t.toLowerCase().replace(/\d+/g, '#').trim();
  const edges = (p: Line[]) => (p.length ? [p[0], p[p.length - 1]] : []);
  const counts = new Map<string, number>();
  for (const p of pages) for (const key of new Set(edges(p).map((l) => norm(l.text)))) counts.set(key, (counts.get(key) ?? 0) + 1);
  const threshold = Math.max(2, Math.ceil(pages.length * 0.5));
  return pages.map((p) =>
    p.filter((l, i) => {
      const edge = i === 0 || i === p.length - 1;
      if (!edge) return true;
      if (PAGE_NUM.test(l.text)) return false;
      return pages.length < 2 || (counts.get(norm(l.text)) ?? 0) < threshold;
    }),
  );
}

function bodySize(lines: Line[]): number {
  const weight = new Map<number, number>();
  for (const l of lines) {
    const k = Math.round(l.size * 2) / 2;
    weight.set(k, (weight.get(k) ?? 0) + l.text.length);
  }
  let best = 0;
  let bestW = -1;
  for (const [k, w] of weight) if (w > bestW) [best, bestW] = [k, w];
  return best || 11;
}

function join(a: string, b: string): string {
  if (/[A-Za-z]-$/.test(a) && /^[a-z]/.test(b)) return a.slice(0, -1) + b;
  return `${a} ${b}`;
}

export function reflowPages(pageItems: TextItem[][]): { title: string | null; html: string } {
  const pages = stripRunning(pageItems.map((items, i) => toLines(items, i)));
  const lines = pages.flat();
  if (!lines.length) return { title: null, html: '' };
  const body = bodySize(lines);
  const isHeading = (l: Line) => l.size / body >= 1.15 && l.text.length <= 140;

  // Distinct heading sizes, largest first. The largest is the title tier only
  // when it is clearly big and opens the document.
  const round = (n: number) => Math.round(n * 2) / 2;
  const tiers = [...new Set(lines.filter(isHeading).map((l) => round(l.size)))].sort((a, b) => b - a);
  const firstHeading = lines.find(isHeading);
  const titleTier = tiers.length && tiers[0] / body >= 1.6 && firstHeading && round(firstHeading.size) === tiers[0] ? tiers[0] : null;
  const rest = tiers.filter((t) => t !== titleTier);
  const levelOf = (size: number): number => {
    const r = round(size);
    if (r === titleTier) return title || out.some((h) => h.startsWith('<h1')) ? 2 : 1;
    return Math.min(4, 2 + rest.indexOf(r));
  };

  const out: string[] = [];
  let title: string | null = null;
  let para: string | null = null;
  let list: { ordered: boolean; items: string[] } | null = null;
  let heading: { level: number; text: string; size: number } | null = null;
  let prev: Line | null = null;

  const flushPara = () => {
    if (para) out.push(`<p>${escapeHtml(para)}</p>`);
    para = null;
  };
  const flushList = () => {
    if (list) {
      const tag = list.ordered ? 'ol' : 'ul';
      out.push(`<${tag}>${list.items.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</${tag}>`);
    }
    list = null;
  };
  const flushHeading = () => {
    if (heading) {
      if (heading.level === 1 && !title) title = heading.text;
      out.push(`<h${heading.level}>${escapeHtml(heading.text)}</h${heading.level}>`);
    }
    heading = null;
  };
  const flushAll = () => {
    flushHeading();
    flushPara();
    flushList();
  };

  for (const line of lines) {
    const samePage = prev && prev.page === line.page;
    const gap = samePage ? prev!.y - line.y : 0;
    const bigGap = samePage && gap > prev!.size * 1.8;
    const prevEndsSentence = prev ? /[.!?:;”"]$/.test(prev.text) : true;

    if (isHeading(line)) {
      if (heading && Math.abs(heading.size - line.size) < 0.5 && !bigGap) {
        heading.text = `${heading.text} ${line.text}`;
      } else {
        flushAll();
        const level = levelOf(line.size);
        heading = { level, text: line.text, size: line.size };
      }
      prev = line;
      continue;
    }
    flushHeading();

    const bullet = line.text.match(BULLET);
    const ordered = bullet ? null : line.text.match(ORDERED);
    if (bullet || ordered) {
      flushPara();
      const isOrdered = Boolean(ordered);
      if (!list || list.ordered !== isOrdered) {
        flushList();
        list = { ordered: isOrdered, items: [] };
      }
      list.items.push(line.text.slice((bullet ?? ordered)![0].length));
      prev = line;
      continue;
    }

    if (list && !bigGap) {
      const items: string[] = (list as { items: string[] }).items;
      items[items.length - 1] = join(items[items.length - 1], line.text);
      prev = line;
      continue;
    }
    flushList();

    const newPara = para === null || bigGap || (!samePage && prevEndsSentence);
    if (newPara) {
      flushPara();
      para = line.text;
    } else {
      para = join(para!, line.text);
    }
    prev = line;
  }
  flushAll();
  return { title, html: out.join('\n') };
}
