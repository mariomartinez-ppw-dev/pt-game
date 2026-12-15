// Inline SVG icons, drawn for this app: no icon font or external file.
// They inherit the text color and are hidden from assistive technology;
// the button that holds each one carries the accessible name.

const svg = (body: string) =>
  `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

export const icons = {
  menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  // Eight teeth are the dashes of a thick circle; the body and hole sit on top.
  settings: svg(
    '<circle cx="12" cy="12" r="8" stroke-width="3.2" stroke-dasharray="3.14 3.14" stroke-linecap="butt"/>' +
      '<circle cx="12" cy="12" r="6" stroke-width="2.4"/>' +
      '<circle cx="12" cy="12" r="2"/>',
  ),
  table: svg('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M4 15h16M10 4v16M15 4v16"/>'),
  sum: svg('<path d="M12 6v12M6 12h12"/>'),
  // A covered cell: a tile with a question mark.
  cover: svg(
    '<rect x="4" y="4" width="16" height="16" rx="2"/>' +
      '<path d="M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.4v.3"/><path d="M12 16.5h.01"/>',
  ),
};
