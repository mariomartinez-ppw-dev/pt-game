import type { Strings } from './i18n';
import { backToTable, reveal, summarize, type State, type Store } from './state';

export interface CoverPanel {
  render(state: State, t: Strings): void;
  /** Puts the focus on "Reveal", for when the mode has just been chosen. */
  focus(): void;
}

/**
 * The 'cover' mode panel, under the board: "Reveal" while the crossing is
 * covered, otherwise a one-line hint. "Close" returns to the table, as in
 * the sum card. The product itself is hidden by cellView, not here.
 */
export function createCoverPanel(
  panel: HTMLElement,
  store: Store,
  onReveal: () => void,
  onClose: () => void,
): CoverPanel {
  const revealButton = document.createElement('button');
  revealButton.type = 'button';
  revealButton.className = 'cover-reveal';
  const text = document.createElement('p');
  text.className = 'cover-text';
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'sum-close';
  panel.append(revealButton, text, close);

  revealButton.addEventListener('click', () => {
    store.set(reveal());
    onReveal();
  });
  close.addEventListener('click', () => {
    store.set(backToTable());
    onClose();
  });

  return {
    render(state, t) {
      panel.hidden = state.mode !== 'cover';
      if (panel.hidden) return;
      const question = summarize(state).kind === 'product';
      revealButton.hidden = !question || state.revealed;
      revealButton.textContent = t.reveal;
      text.hidden = !revealButton.hidden;
      text.textContent = question ? t.coverNext : t.coverEmpty;
      close.textContent = t.close;
    },
    focus: () => revealButton.focus(),
  };
}
