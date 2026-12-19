import type { Strings } from './i18n';
import { icons } from './icons';
import { onPress } from './press';
import type { State } from './state';
import { ERASER, PAINT_COLORS, isBlank, type Tool, type Workshop } from './workshop';

export interface PaintPanel {
  render(state: State, t: Strings): void;
}

/**
 * The 'paint' mode panel, under the board, the same in portrait and in
 * landscape, grouped by what each button does. How to paint: eight colors in
 * two rows of four; the eraser ends the first row and the mirror toggle the
 * second. Under them, icons alone: "Undo" by itself on the left, then the
 * table as a whole, "New", "My tables" and "Print". The mirror is not a tool but a
 * switch that works with any of them: on, it is filled (not ringed). The
 * chosen swatch has a thick ring and a check mark, so it does not rely on
 * color alone; it is the only place that shows the tool (the result strip
 * stays empty). No "Close": modes are left from the menu.
 */
export function createPaintPanel(
  panel: HTMLElement,
  workshop: Workshop,
  onGallery: () => void,
  onPrint: () => void,
): PaintPanel {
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

  const mirror = document.createElement('button');
  mirror.type = 'button';
  mirror.className = 'swatch';
  mirror.dataset.mirror = '';
  mirror.innerHTML = icons.mirror;
  mirror.addEventListener('click', () => workshop.setMirror(!workshop.view().mirror));

  // Under the palette, actions on the whole drawing: icons alone, centered,
  // each named for assistive technology.
  const action = (icon: string) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'paint-action';
    button.innerHTML = icon;
    return button;
  };
  const undo = action(icons.undo);
  // A finger may rest on "Undo" while looking at the table: a long press counts.
  onPress(undo, () => workshop.undo());
  // "New" goes with the table's other actions, apart from "Undo"; a tap by
  // mistake is still undone with it.
  const create = action(icons.plus);
  create.dataset.new = '';
  create.addEventListener('click', () => workshop.create());
  const gallery = action(icons.gallery);
  gallery.setAttribute('aria-haspopup', 'dialog');
  gallery.addEventListener('click', onGallery);
  const print = action(icons.print);
  print.setAttribute('aria-haspopup', 'dialog');
  print.addEventListener('click', onPrint);

  const actions = document.createElement('div');
  actions.className = 'paint-actions';
  actions.append(undo, create, gallery, print);
  palette.append(mirror);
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
      mirror.setAttribute('aria-label', t.mirror);
      mirror.setAttribute('aria-pressed', String(view.mirror));
      undo.setAttribute('aria-label', t.undo);
      undo.disabled = !view.canUndo;
      create.setAttribute('aria-label', t.newTable);
      // A plain table is already new.
      create.disabled = isBlank(view.current.cells);
      gallery.setAttribute('aria-label', t.myTables);
      print.setAttribute('aria-label', t.print);
    },
  };
}
