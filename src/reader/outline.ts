import { numberSections } from './stats';

export interface Section {
  id: string;
  text: string;
  level: number;
  num: string;
  el: HTMLElement;
}

/** Collect h2/h3 (or the two shallowest levels present below h1) and number them. */
export function buildOutline(article: HTMLElement): Section[] {
  let heads = [...article.querySelectorAll<HTMLElement>('h2, h3, h4')];
  if (!heads.length) return [];
  const top = Math.min(...heads.map((h) => Number(h.tagName[1])));
  heads = heads.filter((h) => Number(h.tagName[1]) <= top + 1);
  const levels = heads.map((h) => Number(h.tagName[1]));
  const nums = numberSections(levels);
  return heads.map((el, i) => {
    if (!el.id) el.id = `section-${i + 1}`;
    if (nums[i]) el.dataset.num = nums[i];
    return { id: el.id, text: el.textContent?.trim() ?? '', level: levels[i] - top, num: nums[i], el };
  });
}

export function renderOutline(sections: Section[]): HTMLElement {
  const nav = document.createElement('nav');
  nav.className = 'outline';
  nav.setAttribute('aria-label', 'Contents');
  const list = document.createElement('ol');
  for (const s of sections) {
    const li = document.createElement('li');
    li.className = s.level ? 'sub' : '';
    const a = document.createElement('a');
    a.href = `#${s.id}`;
    a.dataset.id = s.id;
    if (s.num) {
      const n = document.createElement('span');
      n.className = 'num';
      n.textContent = s.num;
      a.appendChild(n);
    }
    a.append(s.text);
    li.appendChild(a);
    list.appendChild(li);
  }
  nav.appendChild(list);
  return nav;
}
