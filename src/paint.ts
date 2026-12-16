import type { Strings } from './i18n';
import { icons } from './icons';
import { onPress } from './press';
import type { State } from './state';
import { ERASER, PAINT_COLORS, type Tool, type Workshop } from './workshop';

export interface PaintPanel {
  render(state: State, t: Strings): void;
}

/** The result strip in 'paint' mode says what the finger will do. */
export function paintStatus(tool: Tool, t: Strings): string {
  return tool === ERASER ? t.erasing : t.painting(t.colorName(tool));
}

/**
 * The 'paint' mode panel, under the board: the palette (eight colors and the
 * eraser), then "Undo" and "My tables". The chosen swatch has a thick ring
 * and a check mark, so it does not rely on color alone. No "Close": modes
 * are left from the menu.
 */
export function createPaintPanel(panel: HTMLElement, workshop: Workshop, onGallery: () => void): PaintPanel {
  const palette = document.createElement('div');
  palette.className = 'paint-palette';
  palette.setAttribute('role', 'group');

  const tools: Tool[] = [...PAINT_COLORS.map((_, i) => i + 1), ERASER];
  const swatches = tools.map((tool) => {
    const swatch = document.createElement('button');
    swatch.type = 'button';
    swatch.className = 'swatch';
    if (tool === ERASER) {
      swatch.dataset.eraser = '';
      swatch.innerHTML = icons.eraser;
    } else {
      swatch.dataset.paint = String(tool);
      swatch.innerHTML = icons.check;
    }
    swatch.addEventListener('click', () => workshop.setTool(tool));
    palette.append(swatch);
    return { tool, swatch };
  });

  const action = (icon: string) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'paint-action';
    button.innerHTML = `${icon}<span></span>`;
    return { button, text: button.querySelector('span')! };
  };
  const undo = action(icons.undo);
  // A finger may rest on "Undo" while looking at the table: a long press counts.
  onPress(undo.button, () => workshop.undo());
  const gallery = action(icons.gallery);
  gallery.button.setAttribute('aria-haspopup', 'dialog');
  gallery.button.addEventListener('click', onGallery);

  const actions = document.createElement('div');
  actions.className = 'paint-actions';
  actions.append(undo.button, gallery.button);
  panel.append(palette, actions);

  return {
    render(state, t) {
      panel.hidden = state.mode !== 'paint';
      if (panel.hidden) return;
      const view = workshop.view();
      palette.setAttribute('aria-label', t.colors);
      for (const { tool, swatch } of swatches) {
        swatch.setAttribute('aria-label', tool === ERASER ? t.eraser : t.colorName(tool));
        swatch.setAttribute('aria-pressed', String(tool === view.tool));
      }
      undo.text.textContent = t.undo;
      undo.button.disabled = !view.canUndo;
      gallery.text.textContent = t.myTables;
    },
  };
}
