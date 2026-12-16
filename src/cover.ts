import type { Strings } from './i18n';
import { fadeIn } from './motion';
import { onPress } from './press';
import { reveal, summarize, type State, type Store } from './state';

export interface CoverPanel {
  render(state: State, t: Strings): void;
  /** Puts the focus on "Reveal", for when the mode has just been chosen. */
  focus(): void;
}

/**
 * The 'cover' mode panel, under the board: "Reveal" while the crossing is
 * covered. Once revealed, the operation with its result takes the button's
 * place, where the child is already looking, with the next-step hint below. There is no "Close": the mode is left
 * from the menu. The product itself is hidden by cellView, not here.
 */
export function createCoverPanel(panel: HTMLElement, store: Store, onReveal: () => void): CoverPanel {
  const revealButton = document.createElement('button');
  revealButton.type = 'button';
  revealButton.className = 'cover-reveal';
  // Not a live region: the result strip already announces the revealed product.
  const answer = document.createElement('p');
  answer.className = 'cover-answer';
  const text = document.createElement('p');
  text.className = 'cover-text';
  panel.append(revealButton, answer, text);

  onPress(revealButton, () => {
    store.set(reveal());
    fadeIn(answer);
    onReveal();
  });

  return {
    render(state, t) {
      panel.hidden = state.mode !== 'cover';
      if (panel.hidden) return;
      const summary = summarize(state);
      const question = summary.kind === 'product';
      revealButton.hidden = !question || state.revealed;
      revealButton.textContent = t.reveal;
      text.hidden = !revealButton.hidden;
      text.textContent = question ? t.coverNext : t.coverEmpty;
      // The product comes from cellView through summarize, so it is never shown while covered.
      answer.hidden = !(question && state.revealed);
      answer.textContent = summary.kind === 'product' && state.revealed
        ? t.operation(summary.row, summary.col, summary.text)
        : '';
    },
    focus: () => revealButton.focus(),
  };
}
