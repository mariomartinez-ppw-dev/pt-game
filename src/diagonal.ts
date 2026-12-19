import type { Strings } from './i18n';
import { fadeIn } from './motion';
import { onPress } from './press';
import { diagonalQuestion, diagonalView, growSquare, showCuriosity, shrinkSquare, type State, type Store } from './state';

export interface DiagonalPanel {
  render(state: State, t: Strings): void;
  /** Puts the focus on "Show", for when the mode has just been chosen. */
  focus(): void;
}

/**
 * The 'diagonal' curiosity panel (GDD §4, curiosity model): why the numbers
 * on the diagonal are called square numbers.
 *
 * 1. Question: "4 × 4 = 16. Filling from 1 × 1 up to here, what shape do
 *    you get?", with the cell framed. A tap on another cell changes it.
 * 2. Think: nothing to answer.
 * 3. Check: "Show" fills the board from 1 × 1 to the cell with squares: a
 *    4 by 4 square.
 * 4. Generalize: "+" grows the square by an L (16 + 9 = 25), up to
 *    10 × 10, and "−" shrinks it, down to 1 × 1. Each step takes two taps:
 *    first the L is outlined (to count it, or about to leave), then it is
 *    filled or taken away. Any tapped cell shows its figure at once, a
 *    rectangle off the diagonal.
 * "Another question" starts again. No score, no rounds, no "Close".
 */
export function createDiagonalPanel(panel: HTMLElement, store: Store): DiagonalPanel {
  const question = document.createElement('p');
  question.className = 'curiosity-question';
  const answer = document.createElement('p');
  answer.className = 'curiosity-answer';
  const text = document.createElement('p');
  text.className = 'curiosity-text';
  const showButton = document.createElement('button');
  showButton.type = 'button';
  showButton.className = 'curiosity-show';
  const nextButton = document.createElement('button');
  nextButton.type = 'button';
  nextButton.className = 'curiosity-next';
  // Once shown, the square grows and shrinks one step at a time, like the
  // steps in Sum: "−", its size, "+".
  const stepper = document.createElement('div');
  stepper.className = 'sum-controls';
  const shrinkButton = document.createElement('button');
  shrinkButton.type = 'button';
  shrinkButton.className = 'sum-step';
  shrinkButton.textContent = '−';
  const size = document.createElement('span');
  size.className = 'sum-progress';
  const growButton = document.createElement('button');
  growButton.type = 'button';
  growButton.className = 'sum-step sum-add';
  growButton.textContent = '+';
  stepper.append(shrinkButton, size, growButton);
  const actions = document.createElement('div');
  actions.className = 'curiosity-actions';
  actions.append(showButton, stepper, nextButton);
  const live = document.createElement('p');
  live.className = 'visually-hidden';
  live.setAttribute('aria-live', 'polite');
  panel.append(question, answer, text, actions, live);

  onPress(showButton, () => {
    store.set(showCuriosity());
    fadeIn(answer);
    (stepper.hidden ? nextButton : growButton).focus();
  });
  // At either end its button turns off: the focus moves to the other one.
  onPress(growButton, () => {
    store.set(growSquare(store.get()));
    if (growButton.disabled) shrinkButton.focus();
  });
  onPress(shrinkButton, () => {
    store.set(shrinkSquare(store.get()));
    if (shrinkButton.disabled) growButton.focus();
  });
  onPress(nextButton, () => {
    store.set(diagonalQuestion(store.get()));
    showButton.focus();
  });

  let lastKey = '';

  return {
    render(state, t) {
      panel.hidden = state.mode !== 'diagonal';
      const view = diagonalView(state);
      if (panel.hidden || !view) {
        lastKey = '';
        return;
      }
      const key = JSON.stringify([view, t.curiosityShow]);
      if (key === lastKey) return;
      const moved = lastKey !== '' && view.shown;
      lastKey = key;

      showButton.textContent = t.curiosityShow;
      nextButton.textContent = t.curiosityNext;
      growButton.setAttribute('aria-label', t.grow);
      shrinkButton.setAttribute('aria-label', t.shrink);
      size.textContent = t.factors(view.row, view.col);
      growButton.disabled = !view.canGrow;
      shrinkButton.disabled = !view.canShrink;
      showButton.hidden = view.shown;
      // Off the diagonal the figure is a rectangle: nothing to grow.
      stepper.hidden = !view.shown || !view.square;
      answer.hidden = !view.shown;
      panel.toggleAttribute('data-shown', view.shown);
      if (!view.shown) {
        question.textContent = t.diagonalQuestion(view.row, view.col, view.text);
        text.textContent = t.diagonalChange;
        live.textContent = question.textContent;
        return;
      }
      question.textContent = t.diagonalMore;
      const edge = view.edge;
      answer.textContent = !edge
        ? t.operation(view.row, view.col, view.text)
        : edge.kind === 'grow'
          ? t.diagonalGrew(edge.inner, edge.cells, view.text)
          : t.diagonalShrank(view.text, edge.cells, edge.inner);
      text.textContent = view.square
        ? t.diagonalSquare(view.row, view.text)
        : t.diagonalRectangle(view.row, view.col, view.text);
      if (moved) fadeIn(answer);
      live.textContent = `${answer.textContent}. ${text.textContent}`;
    },
    focus: () => showButton.focus(),
  };
}
