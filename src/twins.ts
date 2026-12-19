import type { Strings } from './i18n';
import { icons } from './icons';
import { fadeIn } from './motion';
import { onPress } from './press';
import { showCuriosity, twinQuestion, twinsView, type State, type Store } from './state';

export interface TwinsPanel {
  render(state: State, t: Strings): void;
  /** Puts the focus on "Show", for when the mode has just been chosen. */
  focus(): void;
}

/**
 * The 'twins' curiosity panel (GDD §4, curiosity model): "the table is a
 * mirror", discovered rather than shown.
 *
 * 1. Question: "3 × 7 = 21. Is there another 21 in the table?", with the
 *    question's cell framed on the board.
 * 2. Search: each tapped cell is marked; nothing says "wrong".
 * 3. Check: "Show" marks the twin (7 × 3) and the diagonal.
 * 4. Generalize: "Does it happen with other numbers?": any tapped cell
 *    shows its twin at once, as many times as the child wants.
 * "Another question" starts again. No score, no rounds, no "Close".
 * Once shown, "Print to fold" (an icon, after "Another question") prepares a
 * sheet to check the mirror on paper, against a window (src/fold.ts).
 */
export function createTwinsPanel(panel: HTMLElement, store: Store, onFold: () => void): TwinsPanel {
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
  const foldButton = document.createElement('button');
  foldButton.type = 'button';
  foldButton.className = 'curiosity-fold';
  foldButton.innerHTML = icons.print;
  foldButton.setAttribute('aria-haspopup', 'dialog');
  foldButton.addEventListener('click', onFold);
  const actions = document.createElement('div');
  actions.className = 'curiosity-actions';
  actions.append(showButton, nextButton, foldButton);
  const live = document.createElement('p');
  live.className = 'visually-hidden';
  live.setAttribute('aria-live', 'polite');
  panel.append(question, answer, text, actions, live);

  onPress(showButton, () => {
    store.set(showCuriosity());
    fadeIn(answer);
    nextButton.focus();
  });
  onPress(nextButton, () => {
    store.set(twinQuestion(store.get()));
    showButton.focus();
  });

  let lastKey = '';

  return {
    render(state, t) {
      panel.hidden = state.mode !== 'twins';
      const view = twinsView(state);
      if (panel.hidden || !view) {
        lastKey = '';
        return;
      }
      foldButton.setAttribute('aria-label', t.foldPrint);
      foldButton.title = t.foldPrint;
      const key = JSON.stringify([view, t.curiosityShow]);
      if (key === lastKey) return;
      const moved = lastKey !== '' && view.shown;
      lastKey = key;

      showButton.textContent = t.curiosityShow;
      nextButton.textContent = t.curiosityNext;
      showButton.hidden = view.shown;
      foldButton.hidden = !view.shown;
      panel.toggleAttribute('data-shown', view.shown);
      answer.hidden = !view.shown;
      if (!view.shown) {
        question.textContent = t.twinsQuestion(view.row, view.col, view.text);
        text.textContent = t.twinsSearch;
        live.textContent = question.textContent;
        return;
      }
      // Once shown, the question is the general one; the answer is about the tapped cell.
      question.textContent = t.twinsMore;
      answer.textContent = view.onDiagonal
        ? t.operation(view.row, view.col, view.text)
        : t.bothOrders(t.operation(view.row, view.col, view.text), t.operation(view.col, view.row, view.twinText));
      text.textContent = view.onDiagonal ? t.twinsOnDiagonal : t.twinsAcross;
      if (moved) fadeIn(answer);
      live.textContent = `${answer.textContent}. ${text.textContent}`;
    },
    focus: () => showButton.focus(),
  };
}
