import { describe, it, expect } from 'vitest';
import { parseMarkdown } from '../src/parsers/markdown';

describe('parseMarkdown', () => {
  it('uses the first h1 as the title', () => {
    expect(parseMarkdown('# Hello world\n\ntext', 'file.md').title).toBe('Hello world');
  });

  it('falls back to the file name without extension', () => {
    expect(parseMarkdown('just text', 'my-notes.md').title).toBe('my-notes');
  });

  it('gives duplicate headings unique ids', () => {
    const { html } = parseMarkdown('## Setup\n\n## Setup\n', 'a.md');
    expect(html).toContain('id="setup"');
    expect(html).toContain('id="setup-1"');
  });

  it('removes scripts and inline handlers', () => {
    const { html } = parseMarkdown('<script>alert(1)</script>\n\n<img src=x onerror="alert(1)">', 'a.md');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('onerror');
  });

  it('renders GitHub alerts as callouts', () => {
    const { html } = parseMarkdown('> [!WARNING]\n> Careful here', 'a.md');
    expect(html).toContain('markdown-alert-warning');
  });

  it('highlights fenced code', () => {
    const { html } = parseMarkdown('```js\nconst a = 1;\n```', 'a.md');
    expect(html).toContain('hljs');
  });

  it('renders math with KaTeX', () => {
    const { html } = parseMarkdown('Euler: $e^{i\\pi}+1=0$', 'a.md');
    expect(html).toContain('katex');
  });

  it('renders task lists and footnotes', () => {
    const { html } = parseMarkdown('- [x] done\n- [ ] todo\n\nNote[^1]\n\n[^1]: The note.', 'a.md');
    expect(html).toContain('type="checkbox"');
    expect(html).toContain('footnote');
  });

  it('keeps mermaid blocks raw for the diagram renderer', () => {
    const { html } = parseMarkdown('```mermaid\ngraph TD; A-->B\n```', 'a.md');
    expect(html).toContain('class="mermaid"');
    expect(html).toContain('A--&gt;B');
  });

  it('opens external links in a new tab safely', () => {
    const { html } = parseMarkdown('[x](https://example.com)', 'a.md');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
  });
});
