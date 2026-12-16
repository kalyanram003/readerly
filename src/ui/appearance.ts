import { THEMES, FONTS } from '../themes';
import { settings, defaults, type Settings } from '../settings';

const SIZES = { min: 15, max: 26 };
const WIDTHS = [
  { id: 56, name: 'Narrow' },
  { id: 66, name: 'Medium' },
  { id: 80, name: 'Wide' },
];
const LEADINGS = [
  { id: 1.5, name: 'Tight' },
  { id: 1.7, name: 'Normal' },
  { id: 1.9, name: 'Loose' },
];

function segmented<T extends string | number>(name: keyof Settings, label: string, options: { id: T; name: string }[]): string {
  return `<fieldset class="seg"><legend>${label}</legend>${options
    .map((o) => `<label><input type="radio" name="${name}" value="${o.id}" /><span>${o.name}</span></label>`)
    .join('')}</fieldset>`;
}

export function createAppearancePanel(): HTMLElement {
  const panel = document.createElement('div');
  panel.className = 'appearance';
  panel.id = 'appearance';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Appearance');
  panel.innerHTML = `
    <fieldset class="themes"><legend>Theme</legend>
      <label class="swatch auto"><input type="radio" name="theme" value="auto" />
        <span class="chip"><span class="half light">Aa</span><span class="half dark">Aa</span></span>
        <span class="sw-name">Auto</span><span class="sw-note">Follows your system</span></label>
      ${THEMES.map(
        (t) => `<label class="swatch"><input type="radio" name="theme" value="${t.id}" />
          <span class="chip" style="background:${t.bg};color:${t.ink}">Aa<i style="background:${t.accent}"></i></span>
          <span class="sw-name">${t.name}</span><span class="sw-note">${t.note}</span></label>`,
      ).join('')}
    </fieldset>
    <fieldset class="fonts"><legend>Typeface</legend>
      ${FONTS.map(
        (f) => `<label class="font-opt"><input type="radio" name="font" value="${f.id}" /><span style="font-family:${f.stack.replace(/"/g, "'")}">${f.name}</span></label>`,
      ).join('')}
    </fieldset>
    <div class="size-row">
      <span class="row-label" id="size-label">Text size</span>
      <button class="step" data-step="-1" aria-label="Smaller text">A</button>
      <input type="range" name="size" min="${SIZES.min}" max="${SIZES.max}" step="1" aria-labelledby="size-label" />
      <button class="step big" data-step="1" aria-label="Larger text">A</button>
      <output class="size-out"></output>
    </div>
    ${segmented('measure', 'Line width', WIDTHS)}
    ${segmented('leading', 'Line spacing', LEADINGS)}
    <button class="reset" type="button">Reset to defaults</button>`;

  const sync = (s: Settings) => {
    panel.querySelectorAll<HTMLInputElement>('input[type=radio]').forEach((input) => {
      input.checked = String(s[input.name as keyof Settings]) === input.value;
    });
    panel.querySelector<HTMLInputElement>('input[name=size]')!.value = String(s.size);
    panel.querySelector('.size-out')!.textContent = `${s.size}px`;
  };
  settings.subscribe(sync);

  panel.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    const key = input.name as keyof Settings;
    const value = key === 'theme' || key === 'font' ? input.value : Number(input.value);
    settings.set({ [key]: value } as Partial<Settings>);
  });
  panel.addEventListener('input', (e) => {
    const input = e.target as HTMLInputElement;
    if (input.name === 'size') settings.set({ size: Number(input.value) });
  });
  panel.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const step = t.closest<HTMLElement>('[data-step]')?.dataset.step;
    if (step) {
      const size = Math.min(SIZES.max, Math.max(SIZES.min, settings.get().size + Number(step)));
      settings.set({ size });
    }
    if (t.closest('.reset')) {
      const { theme, font, size, measure, leading } = defaults;
      settings.set({ theme, font, size, measure, leading });
    }
  });
  return panel;
}
