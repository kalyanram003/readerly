import MarkdownIt from 'markdown-it';
import anchor from 'markdown-it-anchor';
import footnote from 'markdown-it-footnote';
import taskLists from 'markdown-it-task-lists';
import alerts from 'markdown-it-github-alerts';
import katex from '@vscode/markdown-it-katex';
import hljs from 'highlight.js/lib/common';
import type { ParsedDoc } from '../types';

type MD = InstanceType<typeof MarkdownIt>;
import { sanitize, fileBaseName } from './sanitize';

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .trim()
      .replace(/[^\p{L}\p{N}\s-]/gu, '')
      .replace(/\s+/g, '-') || 'section'
  );
}

function createRenderer(): MD {
  const md: MD = new MarkdownIt({
    html: true,
    linkify: true,
    typographer: true,
    highlight(code, lang) {
      if (lang === 'mermaid') return `<pre class="mermaid">${escapeHtml(code)}</pre>`;
      const label = lang ? `<span class="code-lang">${escapeHtml(lang)}</span>` : '';
      if (lang && hljs.getLanguage(lang)) {
        const out = hljs.highlight(code, { language: lang, ignoreIllegals: true }).value;
        return `<pre class="code-block">${label}<code class="hljs language-${escapeHtml(lang)}">${out}</code></pre>`;
      }
      return `<pre class="code-block">${label}<code class="hljs">${escapeHtml(code)}</code></pre>`;
    },
  });
  md.use(anchor, { slugify, level: [1, 2, 3, 4] })
    .use(footnote)
    .use(taskLists, { enabled: false, label: true })
    .use(alerts)
    .use(katex.default ?? katex, { throwOnError: false });
  return md;
}

let renderer: MD | null = null;

export function parseMarkdown(source: string, fileName: string): ParsedDoc {
  renderer ??= createRenderer();
  const env = {};
  const tokens = renderer.parse(source, env);
  const h1 = tokens.findIndex((t: { type: string; tag: string }) => t.type === 'heading_open' && t.tag === 'h1');
  const title = h1 >= 0 ? tokens[h1 + 1].content.trim() : fileBaseName(fileName);
  const html = sanitize(renderer.renderer.render(tokens, renderer.options, env));
  return { title, html };
}
