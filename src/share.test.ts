import { describe, expect, it, vi } from 'vitest';
import { shareLink } from './share';

const URL_ = 'https://example.org/pt-game/#cover/7x8';
const abort = () => Object.assign(new Error('closed'), { name: 'AbortError' });

describe('shareLink', () => {
  it('opens the share sheet with only the title and the link', async () => {
    const share = vi.fn(async () => {});
    const writeText = vi.fn(async () => {});
    expect(await shareLink('Tabla', URL_, { share, clipboard: { writeText } })).toBe('shared');
    expect(share).toHaveBeenCalledWith({ title: 'Tabla', url: URL_ });
    expect(writeText).not.toHaveBeenCalled();
  });

  it('does nothing else when the sheet is closed without choosing', async () => {
    const writeText = vi.fn(async () => {});
    const share = vi.fn(async () => Promise.reject(abort()));
    expect(await shareLink('Tabla', URL_, { share, clipboard: { writeText } })).toBe('cancelled');
    expect(writeText).not.toHaveBeenCalled();
  });

  it('copies the link when there is no share sheet', async () => {
    const writeText = vi.fn(async () => {});
    expect(await shareLink('Tabla', URL_, { clipboard: { writeText } })).toBe('copied');
    expect(writeText).toHaveBeenCalledWith(URL_);
  });

  it('copies the link when the sheet cannot take it or refuses', async () => {
    const writeText = vi.fn(async () => {});
    const canShare = () => false;
    const share = vi.fn(async () => {});
    expect(await shareLink('Tabla', URL_, { share, canShare, clipboard: { writeText } })).toBe('copied');
    expect(share).not.toHaveBeenCalled();
    const refused = vi.fn(async () => Promise.reject(Object.assign(new Error(), { name: 'NotAllowedError' })));
    expect(await shareLink('Tabla', URL_, { share: refused, clipboard: { writeText } })).toBe('copied');
  });

  it('fails when neither the sheet nor the clipboard works', async () => {
    expect(await shareLink('Tabla', URL_, {})).toBe('failed');
    const writeText = vi.fn(async () => Promise.reject(new Error('denied')));
    expect(await shareLink('Tabla', URL_, { clipboard: { writeText } })).toBe('failed');
  });
});
