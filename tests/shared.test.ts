import { describe, it, expect } from 'vitest';
import { sharedDoc, listShared, slugFromHash } from '../src/shared';

describe('shared documents', () => {
  it('loads the guide from content/', () => {
    expect(sharedDoc('welcome')?.title).toBe('Welcome to mdviewer');
    expect(sharedDoc('welcome')?.shared).toBe(true);
  });

  it('returns null for unknown slugs', () => {
    expect(sharedDoc('nope')).toBeNull();
  });

  it('lists shared docs without the guide', () => {
    expect(listShared().some((e) => e.slug === 'welcome')).toBe(false);
  });

  it('reads slugs from read links only', () => {
    expect(slugFromHash('#/read/markdown-cheatsheet')).toBe('markdown-cheatsheet');
    expect(slugFromHash('#/read/../x')).toBeNull();
    expect(slugFromHash('#setup')).toBeNull();
  });
});
