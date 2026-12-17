/**
 * "Share" in the menu (GDD §2.4): sends the link of what is on screen, its
 * route included. Phones (and the installed app, which has no address bar)
 * open the system's share sheet; elsewhere the link is copied. The app sends
 * nothing anywhere: the person shares it, with the app they choose.
 *
 * Only the title and the link travel, never a text with the operation:
 * "7 × 8 = 56" would give the answer away.
 */
export type ShareOutcome = 'shared' | 'cancelled' | 'copied' | 'failed';

/** The parts of `navigator` used here, so tests can stand in for it. */
export interface ShareTarget {
  share?: (data: ShareData) => Promise<void>;
  canShare?: (data: ShareData) => boolean;
  clipboard?: { writeText(text: string): Promise<void> };
}

export async function shareLink(title: string, url: string, target: ShareTarget): Promise<ShareOutcome> {
  const data = { title, url };
  if (target.share && (!target.canShare || target.canShare(data))) {
    try {
      await target.share(data);
      return 'shared';
    } catch (error) {
      // Closing the sheet without choosing is not a failure: nothing happens.
      if (error instanceof Error && error.name === 'AbortError') return 'cancelled';
      // Any other refusal (not allowed, busy): copy instead.
    }
  }
  if (target.clipboard) {
    try {
      await target.clipboard.writeText(url);
      return 'copied';
    } catch {
      // Clipboard refused (no secure context, no permission).
    }
  }
  return 'failed';
}
