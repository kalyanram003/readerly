export const WPM = 230;

export function countWords(text: string): number {
  const m = text.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu);
  return m ? m.length : 0;
}

export function readingMinutes(words: number): number {
  return Math.max(1, Math.ceil(words / WPM));
}

/** progress is 0..1 through the document. */
export function formatLeft(totalMinutes: number, progress: number): string {
  if (progress >= 0.995) return 'Finished';
  if (progress <= 0.01) return `${totalMinutes} min read`;
  const left = Math.round(totalMinutes * (1 - progress));
  return left < 1 ? 'Almost done' : `${left} min left`;
}

/**
 * Section labels for a run of heading levels, using the two shallowest
 * levels present. A lone section gets no number: numbering one thing adds noise.
 */
export function numberSections(levels: number[]): string[] {
  if (levels.length < 2) return levels.map(() => '');
  const top = Math.min(...levels);
  let major = 0;
  let minor = 0;
  return levels.map((lvl) => {
    if (lvl === top) {
      major++;
      minor = 0;
      return String(major);
    }
    if (lvl === top + 1) {
      minor++;
      return `${major}.${minor}`;
    }
    return '';
  });
}
