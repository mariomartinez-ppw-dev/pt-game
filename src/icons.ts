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
  // Three linked dots: share.
  share: svg('<circle cx="17.5" cy="5.5" r="2.5"/><circle cx="6.5" cy="12" r="2.5"/><circle cx="17.5" cy="18.5" r="2.5"/><path d="M8.7 10.7l6.6-3.9M8.7 13.3l6.6 3.9"/>'),
  // A circled "i": about (the welcome screen again).
  about: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.5" r="0.6" fill="currentColor"/>'),
  // Closes a dialog.
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  table: svg('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M4 15h16M10 4v16M15 4v16"/>'),
  sum: svg('<path d="M12 6v12M6 12h12"/>'),
  // A question mark, bare like the other mode icons.
  cover: svg('<path d="M8.5 8.5a3.5 3.5 0 1 1 4.8 3.3c-.8.3-1.3 1.1-1.3 2v.7"/><path d="M12 19h.01" stroke-width="2.5"/>'),
  // A tile coming down onto a corner of the table: build it with tiles.
  build: svg('<path d="M4 9v9a2 2 0 0 0 2 2h9"/><path d="M4 14.5h11M9.5 9v11"/><rect x="12" y="4" width="8" height="8" rx="1.5" fill="currentColor" stroke="none"/>'),
  // Two arrows going opposite ways: the order of the factors changes.
  swap: svg('<path d="M4 8h15M15 4l4 4-4 4"/><path d="M20 16H5M9 12l-4 4 4 4"/>'),
  // A brush: handle, ferrule and a rounded tip.
  // The table with its diagonal and two mirrored dots: twins across it.
  twins: svg('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 4l16 16" stroke-dasharray="2 2.5"/><circle cx="15.5" cy="8.5" r="1.25" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.25" fill="currentColor"/>'),
  // A square growing from the corner along the diagonal: square numbers.
  diagonal: svg('<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="4" y="4" width="9" height="9" rx="1" fill="currentColor" stroke="none"/><path d="M13 20V13h7" stroke-dasharray="2 2"/>'),
  paint: svg('<path d="M19 3l-8 8"/><path d="M11 11l2 2"/><path d="M10 12c-2.5-.5-4.5 1-5 3.5L4 20c2.5-.2 5-.8 6.5-2.2 1.3-1.3 1.3-3.4 0-4.8"/>'),
  print: svg('<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="7" rx="1.5"/><path d="M7 14h10v6H7z"/>'),
  // A tilted paint bucket with a drop: fills the whole table.
  bucket: svg(
    '<path d="M11 3L3.6 10.4a2 2 0 0 0 0 2.8l5.2 5.2a2 2 0 0 0 2.8 0L19 11z"/><path d="M6.5 2l4.5 4.5"/>' +
      '<path d="M3 12h15"/><path d="M21.5 18.5a2 2 0 0 1-4 0c0-1.5 2-3.5 2-3.5s2 2 2 3.5z"/>',
  ),
  // A tilted rubber eraser on its line.
  eraser: svg(
    '<path d="M8 20l-4.3-4.3a1.5 1.5 0 0 1 0-2.1l9.9-9.9a1.5 1.5 0 0 1 2.1 0l4.6 4.6a1.5 1.5 0 0 1 0 2.1L12 20z"/>' +
      '<path d="M12 20h8"/><path d="M8.6 9.6l5.8 5.8"/>',
  ),
  // An arrow turning back to the left.
  undo: svg('<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  // Four tiles: a gallery of tables.
  gallery: svg(
    '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/>' +
      '<rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  ),
  // Flip horizontal: two triangles facing each other across a dashed axis.
  mirror: svg(
    '<path d="M12 3v18" stroke-dasharray="2 2.6"/><path d="M8.5 7L3 17h5.5z"/><path d="M15.5 7L21 17h-5.5z"/>',
  ),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  // Two overlapping sheets: copy.
  copy: svg(
    '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3"/>',
  ),
  trash: svg(
    '<path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="M6 7l1 12.5a1.5 1.5 0 0 0 1.5 1.5h7a1.5 1.5 0 0 0 1.5-1.5L18 7"/>' +
      '<path d="M10 11v6M14 11v6"/>',
  ),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
};
