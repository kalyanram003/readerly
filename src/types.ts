export type DocKind = 'md' | 'docx' | 'pdf';

export interface Doc {
  id: string;
  title: string;
  kind: DocKind;
  /** Sanitized HTML ready to mount. */
  html: string;
  addedAt: number;
  /** Original PDF bytes, kept so the reader can show the real pages. */
  pdfData?: ArrayBuffer;
  /** Set for documents that ship with the site (content/ folder). */
  shared?: boolean;
}

export interface ParsedDoc {
  title: string;
  html: string;
}
