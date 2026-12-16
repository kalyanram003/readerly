/** Post-mount touches that need a live DOM: table scrolling, copy buttons, diagrams. */
export function enhance(article: HTMLElement): void {
  article.querySelectorAll('table').forEach((table) => {
    if (table.parentElement?.classList.contains('table-wrap')) return;
    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    table.replaceWith(wrap);
    wrap.appendChild(table);
  });

  article.querySelectorAll<HTMLPreElement>('pre.code-block').forEach((pre) => {
    const btn = document.createElement('button');
    btn.className = 'copy-btn';
    btn.type = 'button';
    btn.textContent = 'Copy';
    btn.addEventListener('click', async () => {
      const code = pre.querySelector('code')?.textContent ?? '';
      try {
        await navigator.clipboard.writeText(code);
        btn.textContent = 'Copied';
      } catch {
        btn.textContent = 'Copy failed';
      }
      setTimeout(() => (btn.textContent = 'Copy'), 1500);
    });
    pre.appendChild(btn);
  });

  void renderDiagrams(article);
}

let mermaidCounter = 0;

export async function renderDiagrams(article: HTMLElement): Promise<void> {
  const blocks = [...article.querySelectorAll<HTMLElement>('pre.mermaid')];
  if (!blocks.length) return;
  const { default: mermaid } = await import('mermaid');
  const styles = getComputedStyle(document.documentElement);
  const v = (name: string) => styles.getPropertyValue(name).trim();
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'base',
    fontFamily: v('--font-ui'),
    themeVariables: {
      background: v('--bg'),
      primaryColor: v('--surface'),
      primaryTextColor: v('--ink'),
      primaryBorderColor: v('--ink-faint'),
      lineColor: v('--ink-soft'),
      secondaryColor: v('--code-bg'),
      tertiaryColor: v('--bg'),
    },
  });
  for (const block of blocks) {
    const source = block.dataset.source ?? block.textContent ?? '';
    block.dataset.source = source;
    try {
      const { svg } = await mermaid.render(`mmd-${++mermaidCounter}`, source);
      block.innerHTML = svg;
    } catch {
      block.textContent = source;
      block.classList.add('mermaid-error');
    }
  }
}
