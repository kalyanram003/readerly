<div align="center">

<img src="public/favicon.svg" width="72" height="72" alt="" />

# Readerly

**Markdown, Word and PDF files, set on a page made for reading.**

Drop in a file and get book typography, an outline in the margin, nine themes, side-by-side reading and print to PDF.<br />
Free, open source, and private: your files never leave your browser.

[**Open Readerly**](https://kalyanram003.github.io/readerly/) &nbsp;|&nbsp; [Read the guide](https://kalyanram003.github.io/readerly/#/read/welcome) &nbsp;|&nbsp; [Report a bug](https://github.com/kalyanram003/readerly/issues)

[![Deploy](https://github.com/kalyanram003/readerly/actions/workflows/deploy.yml/badge.svg)](https://github.com/kalyanram003/readerly/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-2c5b8c.svg)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/kalyanram003/readerly?style=flat&color=2c5b8c)](https://github.com/kalyanram003/readerly/stargazers)

<img src="docs/screenshots/reading.png" alt="Readerly showing a document with numbered sections and an outline in the margin" width="900" />

</div>

## Why

Most of what we read for work arrives as a file: a README, a spec, a report, a paper. Editors show those files as raw text, and PDF viewers show them as fixed pages built for printing. Neither was designed for reading on a screen, so long documents feel like a chore and get skimmed or put off.

Readerly takes the file and resets it the way a good book or long-form article would be set. It uses a comfortable line length and a typeface made for screen reading, and it shows at every moment where you are and how much is left.

## Features

### Reading

- **Book typography.** Lines run about 66 characters with generous spacing, set in [Literata](https://github.com/googlefonts/literata), a typeface designed for long reading on screens.
- **Outline in the margin.** Sections are numbered and listed beside the text, with a thread that fills as you read. Click any entry to jump to it. Fold it away with one click (or press <kbd>O</kbd>) and a slim progress thread stays behind until you want it back.
- **Progress you can feel.** A progress bar and "6 min left" stay in the header, and every saved document shows how far you got.
- **Focus mode.** Dims everything except the paragraph you are reading.
- **Side by side.** Split the screen to read two documents at once, each with its own outline and Replace button. Link scroll moves both together.
- **Print and save as PDF.** Prints just the document, ink on white whatever the theme, with sensible page breaks and link addresses written out.

### Files

| Format | What you get |
| --- | --- |
| Markdown (`.md`) | Everything GitHub renders: tables, task lists, footnotes, callouts (`> [!NOTE]`), highlighted code, KaTeX math and Mermaid diagrams |
| Word (`.docx`) | Headings, lists, tables, links and images, mapped from Word styles |
| PDF (`.pdf`) | A reflowed reading view rebuilt from the text, plus the original pages one click away |

### Make it yours

<img src="docs/screenshots/themes.png" alt="The appearance panel with nine themes, five typefaces and size controls" width="900" />

- **Nine themes:**
  - Light: Porcelain, Linen, Dawn and Newsprint.
  - Dark: Lamplight, Graphite, Forest, Blueprint and Midnight (true black for OLED).
  - Auto follows your system setting.
- **Five typefaces:** Literata, Source Serif, Atkinson Hyperlegible, OpenDyslexic and a typewriter mono.
- **Text size, line width and line spacing**, remembered between visits.

| Split view | Blueprint | Focus mode in Lamplight |
| --- | --- | --- |
| <img src="docs/screenshots/split.png" alt="Two documents side by side" /> | <img src="docs/screenshots/blueprint.png" alt="Callouts and code in the Blueprint theme" /> | <img src="docs/screenshots/focus-lamplight.png" alt="Focus mode dimming all but the current paragraph" /> |

### Private by design

There is no server and no account. Files are parsed inside your browser and saved in its local storage (IndexedDB) so they reopen where you stopped. Nothing is uploaded, tracked or shared unless you put a file in the repository yourself.

## How PDFs are handled

A PDF records where each glyph sits on the page, not which line is a heading. Readerly rebuilds the structure from that layout:

- font sizes are ranked into heading levels
- wrapped lines and hyphenated words are joined back together
- bullet lines become lists
- running headers and page numbers that repeat on every page are dropped

This works well for reports, articles and papers, and less well for slides and multi-column layouts. The **Pages** button always shows the original, and scanned PDFs (images with no text) open as pages.

Old `.doc` files aren't supported. Open them in Word or LibreOffice and save as `.docx`.

## Share a document with a link

Any Markdown file in [`content/`](content) is published with the site:

1. Add a file, for example `content/onboarding.md`, and push to `main`.
2. It appears under "Shared on this site" on the home screen.
3. Anyone can open it at `https://kalyanram003.github.io/readerly/#/read/onboarding`, or use **Copy link** in the reader.

## Run it locally

You need Node.js 20 or newer.

```bash
git clone https://github.com/kalyanram003/readerly.git
cd readerly
npm install
npm run dev      # http://localhost:5173
npm test         # parser, PDF reflow, library and routing tests
npm run build    # production build in dist/
```

## Host your own copy

**GitHub Pages:** fork the repository, then go to Settings > Pages and set Source to "GitHub Actions". Every push to `main` runs the tests and deploys.

**Vercel:**

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/kalyanram003/readerly)

**Custom domain:**

1. Put the domain on a single line in `public/CNAME`.
2. Point the domain's DNS at GitHub Pages.

The build serves from the root automatically when that file exists.

## How it works

```mermaid
flowchart LR
  F[Your file] --> P{Format}
  P -->|.md| M[markdown-it]
  P -->|.docx| W[mammoth]
  P -->|.pdf| D[pdf.js + reflow]
  M & W & D --> S[DOMPurify]
  S --> R[Reader: outline, progress, themes]
  R --> L[(IndexedDB on your device)]
```

The app is a static site built with Vite and TypeScript, with no UI framework. Heavy parts (pdf.js, mammoth, Mermaid and the extra typefaces) load only when a file needs them.

```text
src/
  parsers/   markdown.ts, docx.ts, pdf.ts, reflow.ts (PDF structure), sanitize.ts
  reader/    pane.ts (one reading pane), outline.ts, stats.ts, print.ts, enhance.ts
  ui/        home.ts, shelf.ts, appearance.ts
  styles/    themes.css, prose.css (reading typography), print.css, ...
content/     Markdown files published with the site
tests/       Vitest suites
```

## Roadmap

- [ ] Highlights and margin notes, saved with the document
- [ ] EPUB support
- [ ] Install as an app and read offline
- [ ] Keyboard shortcuts for themes, focus and navigation
- [ ] Export a document as a single self-contained HTML file

Ideas and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) © kalyanram003
