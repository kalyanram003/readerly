# Contributing to Readerly

Thanks for taking the time to help. Bug reports, ideas and pull requests are all welcome.

## Reporting a bug

Open an issue with:

- what you did and what you expected
- the browser and operating system
- if it is about a specific file, a small sample that shows the problem (remove anything private first)

PDF layout problems are the most useful with a sample. Reflow is heuristic, and real files are the best way to improve it.

## Making a change

1. Fork the repository and create a branch from `main`.
2. `npm install`, then `npm run dev` to work with live reload.
3. Add or update tests in `tests/` for logic changes (parsers, reflow, library, routing).
4. Make sure `npm test` and `npm run build` both pass.
5. Open a pull request that explains what changed and why. Screenshots help for anything visual.

## Guidelines

- Keep it static and private. Files must never leave the browser, so no servers, analytics or third-party requests.
- Load large libraries lazily, so the first page stays fast.
- New themes must set every token in `src/styles/themes.css` and keep body text at WCAG AA contrast or better.
- Write interface text in plain, sentence-case English, and describe what a control does.
