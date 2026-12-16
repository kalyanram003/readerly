import { describe, it, expect } from 'vitest';
import { countWords, readingMinutes, numberSections, formatLeft } from '../src/reader/stats';

describe('reading stats', () => {
  it('counts words across whitespace and punctuation', () => {
    expect(countWords('  Hello, world.\nThis is   mdviewer ')).toBe(5);
    expect(countWords('')).toBe(0);
  });

  it('rounds reading time up to at least one minute at 230 wpm', () => {
    expect(readingMinutes(10)).toBe(1);
    expect(readingMinutes(2300)).toBe(10);
  });

  it('describes time left', () => {
    expect(formatLeft(12, 0)).toBe('12 min read');
    expect(formatLeft(12, 0.5)).toBe('6 min left');
    expect(formatLeft(12, 0.99)).toBe('Almost done');
    expect(formatLeft(12, 1)).toBe('Finished');
  });
});

describe('numberSections', () => {
  it('numbers h2 and h3 as 1, 1.1, 2', () => {
    expect(numberSections([2, 3, 3, 2, 3])).toEqual(['1', '1.1', '1.2', '2', '2.1']);
  });

  it('treats the top level present as the first level', () => {
    expect(numberSections([3, 4, 3])).toEqual(['1', '1.1', '2']);
  });

  it('handles a sub-heading before any top heading', () => {
    expect(numberSections([3, 2, 3])).toEqual(['0.1', '1', '1.1']);
  });

  it('returns nothing for a single section', () => {
    expect(numberSections([2])).toEqual(['']);
  });
});
