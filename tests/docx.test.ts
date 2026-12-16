import { describe, it, expect } from 'vitest';
import { Document, Packer, Paragraph, HeadingLevel, TextRun, Table, TableRow, TableCell } from 'docx';
import { parseDocx } from '../src/parsers/docx';

async function makeDocx(withTitle = true): Promise<ArrayBuffer> {
  const children = [
    ...(withTitle ? [new Paragraph({ text: 'Quarterly Plan', heading: HeadingLevel.TITLE })] : []),
    new Paragraph({ text: 'Goals', heading: HeadingLevel.HEADING_1 }),
    new Paragraph({ children: [new TextRun('Ship the '), new TextRun({ text: 'reader', bold: true }), new TextRun('.')] }),
    new Paragraph({ text: 'First item', bullet: { level: 0 } }),
    new Table({ rows: [new TableRow({ children: [new TableCell({ children: [new Paragraph('Cell A')] })] })] }),
  ];
  const buf = await Packer.toBuffer(new Document({ sections: [{ children }] }));
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
}

describe('parseDocx', () => {
  it('maps Word title and headings to h1/h2 and uses the title', async () => {
    const out = await parseDocx(await makeDocx(), 'plan.docx');
    expect(out.title).toBe('Quarterly Plan');
    expect(out.html).toContain('<h1>Quarterly Plan</h1>');
    expect(out.html).toMatch(/<h2[^>]*>Goals<\/h2>/);
  });

  it('keeps bold text, lists and tables', async () => {
    const { html } = await parseDocx(await makeDocx(), 'plan.docx');
    expect(html).toContain('<strong>reader</strong>');
    expect(html).toContain('<li>First item</li>');
    expect(html).toContain('<table>');
  });

  it('promotes the first heading when there is no Title style', async () => {
    const out = await parseDocx(await makeDocx(false), 'notes.docx');
    expect(out.title).toBe('Goals');
    expect(out.html).toMatch(/<h1[^>]*>Goals<\/h1>/);
  });

  it('falls back to the file name when there are no headings', async () => {
    const buf = await Packer.toBuffer(new Document({ sections: [{ children: [new Paragraph('Just text.')] }] }));
    const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
    expect((await parseDocx(ab, 'notes.docx')).title).toBe('notes');
  });
});
