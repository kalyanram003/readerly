# Welcome to Readerly

Drop a Markdown, Word or PDF file anywhere on this page and it opens here, set for reading: comfortable line length, a real book typeface, an outline in the margin and a quiet bar that tells you how far you have come.

Nothing is uploaded. Files are read inside your browser and kept on this device, so you can close the tab and pick up where you left off.

## What it does with your file

Every format is turned into the same clean page, so a hastily written README and a polished report read the same way.

| Format | What you get |
| --- | --- |
| Markdown (`.md`) | Full GitHub-style rendering: tables, task lists, footnotes, callouts, code, math and diagrams |
| Word (`.docx`) | Headings, lists, tables, links and images, without Word's page clutter |
| PDF (`.pdf`) | A reflowed reading view built from the text, plus the original pages one click away |

> [!NOTE]
> PDFs do not store which line is a heading. The reading view guesses from font sizes, so it is good for articles and reports, less so for slides or scanned pages. The **Pages** button always shows the original.

## Reading two things at once

Press **Split** to open a second pane. Each pane has its own document, its own outline and its own **Replace** button, so you can compare two versions of a spec or keep notes open beside a paper. Turn on **Link scroll** to move both together.

## Make it yours

The **Aa** menu holds the themes, typefaces and sizes. A few suggestions:

1. **Porcelain** or **Linen** for daytime reading.
2. **Lamplight** or **Graphite** in the evening.
3. **Hyperlegible** or **OpenDyslexic** type if letters tend to blur together.

### Hide the outline

The outline in the margin folds away with the button beside **Contents**, or press **O**. A thin thread stays behind to show your progress; click it to bring the outline back.

### Focus mode

**Focus** dims everything except the paragraph you are reading. It helps on long documents when your eyes keep jumping ahead.

## A few things Markdown can do here

Code is coloured to match the theme:

```ts
function readingTime(words: number, wpm = 230): string {
  const minutes = Math.max(1, Math.round(words / wpm));
  return `${minutes} min read`;
}
```

Math is typeset properly: $e^{i\pi} + 1 = 0$, or on its own line,

$$
\int_0^\infty e^{-x^2}\,dx = \frac{\sqrt{\pi}}{2}
$$

Diagrams are drawn from text:

```mermaid
flowchart LR
  A[Your file] --> B[Read in the browser]
  B --> C[Cleaned and typeset]
  C --> D[Saved on this device]
```

And checklists stay checklists:

- [x] Open a file
- [x] Pick a theme
- [ ] Read something you have been putting off

> [!TIP]
> Want a document to be readable by anyone with a link? Put the `.md` file in the `content/` folder of the repository and push. It appears on the home page for every visitor.

That's all. Close this and open something worth reading.[^1]

[^1]: This page is itself a Markdown file, `content/welcome.md`.
