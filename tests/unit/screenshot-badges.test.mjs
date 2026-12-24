// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { badgeFor } from '../../tools/screenshot-badges.mjs';

const at = (path) => `https://a.espncdn.com/i/teamlogos/${path}`;

describe('stand-in badges for the README pictures', () => {
  it('draws a team’s initials for its logo address, light or dark', () => {
    expect(badgeFor(at('nhl/500/cbj.png'))).toContain('>CBJ</text>');
    expect(badgeFor(at('nhl/500-dark/cbj.png'))).toBe(badgeFor(at('nhl/500/cbj.png')));
  });
  it('keeps an ampersand in the initials', () => {
    expect(badgeFor(at('ncaa/500/245.png'))).toContain('>TA&amp;M</text>');
  });
  it('answers null for anything that is not a team logo', () => {
    expect(badgeFor('https://a.espncdn.com/i/headshots/players/full/1.png')).toBeNull();
    expect(badgeFor(at('nhl/500/nobody.png'))).toBeNull();
  });
});
