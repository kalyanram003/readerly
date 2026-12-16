import type { Entry } from '../library';
import { icons } from '../icons';

const KIND_LABEL = { md: 'Markdown', docx: 'Word', pdf: 'PDF' } as const;

function ago(ts: number): string {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  const d = Math.floor(s / 86400);
  return d === 1 ? 'yesterday' : d < 30 ? `${d} days ago` : new Date(ts).toLocaleDateString();
}

export interface ShelfActions {
  open(id: string): void;
  remove?(id: string): void;
}

/** A list of saved documents; used on the home screen and in the library drawer. */
export function renderShelf(entries: Entry[], actions: ShelfActions): HTMLElement {
  const list = document.createElement('ul');
  list.className = 'shelf';
  for (const e of entries) {
    const li = document.createElement('li');
    const read = e.read ?? 0;
    const pct = Math.round(read * 100);
    li.innerHTML = `
      <button class="shelf-open" type="button">
        <span class="shelf-kind kind-${e.kind}">${KIND_LABEL[e.kind]}</span>
        <span class="shelf-title"></span>
        <span class="shelf-meta">${ago(e.openedAt)}${pct > 2 ? `, ${pct >= 99 ? 'finished' : `${pct}% read`}` : ''}</span>
        <span class="shelf-bar" style="--p:${read}"></span>
      </button>
      ${actions.remove ? `<button class="tool shelf-remove" type="button" title="Remove from this device">${icons.trash}<span class="sr-only">Remove</span></button>` : ''}`;
    li.querySelector('.shelf-title')!.textContent = e.title;
    li.querySelector('.shelf-open')!.addEventListener('click', () => actions.open(e.id));
    li.querySelector('.shelf-remove')?.addEventListener('click', () => actions.remove?.(e.id));
    list.appendChild(li);
  }
  return list;
}
