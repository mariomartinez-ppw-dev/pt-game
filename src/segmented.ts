/**
 * A segmented control (a "pill"): a row of options where a pill sits under
 * the chosen one. Design rule (GDD §2.2): every pill in the app animates
 * between options and can be dragged with a finger, like a switch; tapping
 * an option and the arrow keys do the same.
 *
 * Built as a tablist: each option is a tab. The caller names the options,
 * links them to their panels and decides what choosing one means.
 */
export interface Segmented {
  element: HTMLElement;
  options: HTMLButtonElement[];
  /** Shows `index` as chosen: moves the pill, sets aria-selected and tab order. */
  select(index: number): void;
}

/** Finger travel before a press becomes a drag; shorter is a tap. */
const DRAG_THRESHOLD_PX = 8;

export function createSegmented(count: number, onChoose: (index: number) => void): Segmented {
  const element = document.createElement('div');
  element.className = 'segmented';
  element.setAttribute('role', 'tablist');
  element.style.setProperty('--count', String(count));

  const options: HTMLButtonElement[] = [];
  for (let i = 0; i < count; i++) {
    const option = document.createElement('button');
    option.type = 'button';
    option.className = 'segmented-option';
    option.setAttribute('role', 'tab');
    option.addEventListener('click', () => onChoose(i));
    element.append(option);
    options.push(option);
  }

  let current = 0;

  function select(index: number): void {
    current = index;
    element.style.setProperty('--index', String(index));
    options.forEach((option, i) => {
      option.setAttribute('aria-selected', String(i === index));
      option.tabIndex = i === index ? 0 : -1;
    });
  }

  // Keyboard: arrows move between options and choose them, as tablists do.
  element.addEventListener('keydown', (event) => {
    let next: number;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = current + 1;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = current - 1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = count - 1;
    else return;
    event.preventDefault();
    next = (next + count) % count;
    onChoose(next);
    options[next].focus();
  });

  // Drag: the pill follows the finger and, on release, settles on the
  // nearest option. A short press stays a plain tap (the option's click).
  let drag: { pointerId: number; startX: number; startIndex: number; moving: boolean; near: number } | null = null;
  let swallowClick = false;

  const segmentWidth = () => options[0].getBoundingClientRect().width;

  element.addEventListener('pointerdown', (event) => {
    if (drag || (event.pointerType === 'mouse' && event.button !== 0)) return;
    swallowClick = false;
    drag = { pointerId: event.pointerId, startX: event.clientX, startIndex: current, moving: false, near: current };
  });

  element.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const dx = event.clientX - drag.startX;
    if (!drag.moving) {
      if (Math.abs(dx) < DRAG_THRESHOLD_PX) return;
      drag.moving = true;
      element.setPointerCapture(event.pointerId);
      element.toggleAttribute('data-dragging', true);
    }
    const width = segmentWidth();
    const x = Math.min(width * (count - 1), Math.max(0, drag.startIndex * width + dx));
    element.style.setProperty('--drag-x', `${x}px`);
    drag.near = Math.round(x / width);
    options.forEach((option, i) => option.toggleAttribute('data-near', i === drag!.near));
  });

  function endDrag(event: PointerEvent, cancelled: boolean): void {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const { moving, near } = drag;
    drag = null;
    if (!moving) return;
    // The click that follows a drag is not a tap.
    swallowClick = true;
    setTimeout(() => (swallowClick = false), 0);
    element.removeAttribute('data-dragging');
    options.forEach((option) => option.removeAttribute('data-near'));
    // Without the drag position, the pill glides to its option.
    if (!cancelled && near !== current) onChoose(near);
  }

  element.addEventListener('pointerup', (event) => endDrag(event, false));
  element.addEventListener('pointercancel', (event) => endDrag(event, true));
  element.addEventListener(
    'click',
    (event) => {
      if (!swallowClick) return;
      swallowClick = false;
      event.stopPropagation();
      event.preventDefault();
    },
    true,
  );

  select(0);
  return { element, options, select };
}
