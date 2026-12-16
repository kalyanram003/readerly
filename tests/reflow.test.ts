import { describe, it, expect } from 'vitest';
import { reflowPages, type TextItem } from '../src/parsers/reflow';

/** Build one page of lines; each line is [text, size, yGap?]. */
function page(lines: [string, number, number?][], top = 800): TextItem[] {
  let y = top;
  return lines.map(([str, size, gap]) => {
    y -= gap ?? size * 1.4;
    return { str, x: 72, y, size };
  });
}

describe('reflowPages', () => {
  it('turns large text into headings and the first big one into the title', () => {
    const out = reflowPages([
      page([
        ['Annual Report', 24],
        ['This is the body text of the report and it goes on.', 11],
        ['Results', 15, 30],
        ['Numbers went up this year.', 11],
      ]),
    ]);
    expect(out.title).toBe('Annual Report');
    expect(out.html).toContain('<h1>Annual Report</h1>');
    expect(out.html).toContain('<h2>Results</h2>');
  });

  it('ranks heading levels by distinct font size', () => {
    const out = reflowPages([
      page([
        ['Big Title', 24],
        ['Intro paragraph text here.', 11],
        ['Chapter', 18, 30],
        ['Body text.', 11],
        ['Section', 16, 30],
        ['More body.', 11],
        ['Chapter Two', 18, 30],
      ]),
    ]);
    expect(out.html).toContain('<h2>Chapter</h2>');
    expect(out.html).toContain('<h3>Section</h3>');
    expect(out.html).toContain('<h2>Chapter Two</h2>');
  });

  it('joins wrapped lines into one paragraph and fixes hyphenation', () => {
    const out = reflowPages([
      page([
        ['The quick brown fox jumps over the lazy dog and keeps run-', 11],
        ['ning across the field until dark.', 11],
        ['A new paragraph starts after a gap.', 11, 30],
      ]),
    ]);
    expect(out.html).toContain('<p>The quick brown fox jumps over the lazy dog and keeps running across the field until dark.</p>');
    expect(out.html).toContain('<p>A new paragraph starts after a gap.</p>');
  });

  it('turns bullet lines into a list', () => {
    const out = reflowPages([page([['Body line here.', 11], ['• First point', 11, 20], ['• Second point', 11]])]);
    expect(out.html).toContain('<ul><li>First point</li><li>Second point</li></ul>');
  });

  it('drops running headers and page numbers repeated on every page', () => {
    const mk = (n: number) =>
      page([
        ['ACME Confidential', 9],
        [`Page body ${n} has real words in it.`, 11, 30],
        [String(n), 9, 40],
      ]);
    const out = reflowPages([mk(1), mk(2), mk(3)]);
    expect(out.html).not.toContain('ACME Confidential');
    expect(out.html).not.toMatch(/<p>\d<\/p>/);
    expect(out.html).toContain('Page body 2');
  });

  it('merges items on the same baseline into one line', () => {
    const items: TextItem[] = [
      { str: 'world', x: 120, y: 700, size: 11 },
      { str: 'Hello', x: 72, y: 700.4, size: 11 },
    ];
    expect(reflowPages([items]).html).toContain('<p>Hello world</p>');
  });

  it('escapes HTML in extracted text', () => {
    expect(reflowPages([page([['a <b> & c', 11]])]).html).toContain('a &lt;b&gt; &amp; c');
  });

  it('reports no text for empty or scanned pages', () => {
    expect(reflowPages([[], []]).html).toBe('');
  });
});
