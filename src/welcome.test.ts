import { describe, expect, it } from 'vitest';
import { shouldWelcome } from './welcome';

describe('shouldWelcome', () => {
  it('shows on the first visit to the plain address', () => {
    expect(shouldWelcome(false, '', false)).toBe(true);
    expect(shouldWelcome(false, '#', false)).toBe(true);
  });

  it('never shows again once passed', () => {
    expect(shouldWelcome(true, '', false)).toBe(false);
  });

  it('lets a link with a route open what it points to', () => {
    expect(shouldWelcome(false, '#sum/7x6', false)).toBe(false);
    expect(shouldWelcome(false, '#build', false)).toBe(false);
  });

  it('never shows in the installed app', () => {
    expect(shouldWelcome(false, '', true)).toBe(false);
  });
});
