// Inline SVG icons, drawn for this app: no icon font or external file.
// They inherit the text color and are hidden from assistive technology;
// the button that holds each one carries the accessible name.

const svg = (body: string) =>
  `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

export const icons = {
  menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  // A gear with eight teeth and a hole, drawn in outline like the menu icon.
  settings: svg(
    '<path stroke-width="1.75" d="M10.16 4.63L10.44 2.12A10 10 0 0 1 13.56 2.12L13.84 4.63A7.6 7.6 0 0 1 15.91 5.49L17.88 3.91A10 10 0 0 1 20.09 6.12L18.51 8.09A7.6 7.6 0 0 1 19.37 10.16L21.88 10.44A10 10 0 0 1 21.88 13.56L19.37 13.84A7.6 7.6 0 0 1 18.51 15.91L20.09 17.88A10 10 0 0 1 17.88 20.09L15.91 18.51A7.6 7.6 0 0 1 13.84 19.37L13.56 21.88A10 10 0 0 1 10.44 21.88L10.16 19.37A7.6 7.6 0 0 1 8.09 18.51L6.12 20.09A10 10 0 0 1 3.91 17.88L5.49 15.91A7.6 7.6 0 0 1 4.63 13.84L2.12 13.56A10 10 0 0 1 2.12 10.44L4.63 10.16A7.6 7.6 0 0 1 5.49 8.09L3.91 6.12A10 10 0 0 1 6.12 3.91L8.09 5.49A7.6 7.6 0 0 1 10.16 4.63Z"/>' +
      '<circle stroke-width="1.75" cx="12" cy="12" r="3"/>',
  ),
  // Closes a dialog.
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  table: svg('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M4 15h16M10 4v16M15 4v16"/>'),
  sum: svg('<path d="M12 6v12M6 12h12"/>'),
  // A covered cell: a tile with a question mark.
  cover: svg(
    '<rect x="4" y="4" width="16" height="16" rx="2"/>' +
      '<path d="M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.4v.3"/><path d="M12 16.5h.01"/>',
  ),
  // Two arrows going opposite ways: the order of the factors changes.
  swap: svg('<path d="M4 8h15M15 4l4 4-4 4"/><path d="M20 16H5M9 12l-4 4 4 4"/>'),
  // A brush: handle, ferrule and a rounded tip.
  paint: svg('<path d="M19 3l-8 8"/><path d="M11 11l2 2"/><path d="M10 12c-2.5-.5-4.5 1-5 3.5L4 20c2.5-.2 5-.8 6.5-2.2 1.3-1.3 1.3-3.4 0-4.8"/>'),
  print: svg('<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="7" rx="1.5"/><path d="M7 14h10v6H7z"/>'),
};
