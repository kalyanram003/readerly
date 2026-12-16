const svg = (body: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const icons = {
  logo: `<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="currentColor"/><path d="M9 8v16M9 8c4 0 7 1.5 7 4.5V24c0-2.5-3-3.5-7-3.5M23 8v16M23 8c-4 0-7 1.5-7 4.5" fill="none" stroke="var(--bg)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="23" cy="24" r="2" fill="var(--accent)"/></svg>`,
  open: svg('<path d="M12 4v11M7.5 8.5 12 4l4.5 4.5"/><path d="M5 14v4.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V14"/>'),
  library: svg('<path d="M5 4h3v16H5zM10 4h3v16h-3z"/><path d="m15.5 4.8 2.9-.8 3.1 15.4-2.9.8z"/>'),
  split: svg('<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M12 5v14"/>'),
  focus: svg('<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><path d="M9 12h6"/>'),
  type: svg('<path d="M4 19 9 5l5 14M5.8 14h6.4"/><path d="M15.5 12.5c.6-1 1.6-1.5 2.8-1.5 1.7 0 2.7 1 2.7 2.6V19m0-3.2c-.8 1.9-5.5 2.4-5.5 0 0-1.6 2-2 5.5-2"/>'),
  replace: svg('<path d="M4 9h13l-3.5-3.5M20 15H7l3.5 3.5"/>'),
  close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  link: svg('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  pages: svg('<path d="M7 3.5h7l4 4V19a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19V5a1.5 1.5 0 0 1 1-1.5z"/><path d="M14 3.5V8h4"/>'),
  trash: svg('<path d="M5 7h14M10 4h4M8 7l.7 12a1.5 1.5 0 0 0 1.5 1.4h3.6a1.5 1.5 0 0 0 1.5-1.4L16 7"/>'),
  print: svg('<path d="M7 9V4h10v5"/><rect x="3.5" y="9" width="17" height="8" rx="1.5"/><path d="M7 14h10v6H7z"/>'),
  collapse: svg('<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M9 4.5v15M15.5 10 13 12l2.5 2"/>'),
  expand: svg('<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M9 4.5v15M13 10l2.5 2-2.5 2"/>'),
  contents: svg('<path d="M4 6h2M9 6h11M4 12h2M9 12h11M4 18h2M9 18h11"/>'),
};
