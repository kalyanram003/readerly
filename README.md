# mdviewer

Markdown, Word and PDF files are hard to read in a plain editor. mdviewer opens them on a page built for reading: a book typeface, comfortable line length, an outline in the margin and a progress bar that shows how far you've got.

**Live site:** https://kalyanram003.github.io/mdviewer/

![Reading a document in mdviewer](docs/screenshots/reading.png)

## Features

- **Open `.md`, `.docx` and `.pdf` files.** Drag a file onto the page or use Open. Markdown gets the full GitHub feature set: tables, task lists, footnotes, callouts (`> [!NOTE]`), highlighted code, KaTeX math and Mermaid diagrams.
- **Reading aids.** Section numbers hang in the margin. The sticky outline has a thread that fills as you read, and the header shows the time left. Focus mode dims everything except the paragraph you're on.
- **Side-by-side reading.** Split the screen and open a different document on each side. Each side has its own Replace button, and Link scroll moves both together.
- **Nine themes**, with an Auto mode that follows your system:
  - Light: Porcelain, Linen, Dawn and Newsprint.
  - Dark: Lamplight, Graphite, Forest, Blueprint and Midnight (true black for OLED).
- **Five typefaces**, including Atkinson Hyperlegible and OpenDyslexic. You can also change text size, line width and line spacing.
- **Your files stay on your device.** Nothing is uploaded. Files are parsed in the browser and kept in IndexedDB, and each one reopens at the place you stopped.
- **Shared documents.** Any Markdown file in `content/` is published with the site and gets its own link: `/#/read/<file-name>`.

| Split view | Blueprint theme | A PDF, reflowed, in Lamplight |
| --- | --- | --- |
| ![](docs/screenshots/split.png) | ![](docs/screenshots/blueprint.png) | ![](docs/screenshots/pdf-lamplight.png) |

## How PDFs are handled

A PDF stores where each glyph sits on the page, not which line is a heading. mdviewer rebuilds the structure from that layout:

- font sizes are ranked into heading levels
- wrapped lines and hyphenated words are joined back together
- bullet lines become lists
- running headers and page numbers that repeat on every page are dropped

This works well for reports, articles and papers, and less well for slides or multi-column layouts. The **Pages** button always shows the original. Scanned PDFs have no text layer, so they open in the original-pages view only.

## Why it looks the way it does

- **Line length of about 66 characters and line height of 1.7.** Long lines make the eye lose its place on the return sweep. Cramped lines make paragraphs feel heavier than they are.
- **Literata for body text.** It was designed for long-form reading on screens.
- **Visible progress.** The time left, the outline thread and the progress bar on each saved document answer "how much more?", which is often the reason people stop reading.
- **A quiet interface.** The controls stay out of the text column and there's no decoration competing with the words.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # parser, reflow, library and routing tests
npm run build    # production build in dist/
```

## Deploy

Every push to `main` runs the tests and publishes to GitHub Pages through `.github/workflows/deploy.yml`.

To host on Vercel instead, import the repository and keep the defaults: build command `npm run build`, output directory `dist`.

## Sharing a document

1. Put a Markdown file in `content/`, for example `content/onboarding.md`.
2. Push to `main`.
3. It appears under "Shared on this site" on the home screen, at `https://kalyanram003.github.io/mdviewer/#/read/onboarding`.

## Built with

Vite and TypeScript, with no framework. Parsing uses markdown-it, mammoth (Word) and pdf.js. HTML is sanitized with DOMPurify, and saved documents are stored with idb-keyval.

## License

MIT © kalyanram003
