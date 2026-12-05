import { expect, test } from 'vitest';
import { score, nextProfile, direction } from './deck.js';

test('history drives the next card, signed score and last-in-first-out undo', () => {
  const profiles = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  const history = [
    { profileId: 'a', action: 'like' },
    { profileId: 'b', action: 'pass' },
  ];
  expect(score(history)).toBe(5);
  expect(nextProfile(profiles, history.slice(0, -1))).toEqual(profiles[1]);
  expect(score([{ action: 'skip' }])).toBe(-5);
});
test('a small drag and a downward drag are ignored', () => {
  expect([
    direction(10, 8),
    direction(4, 90),
    direction(-80, 5),
    direction(1, -80),
    direction(90, 4),
  ]).toEqual([null, null, 'pass', 'skip', 'like']);
});
