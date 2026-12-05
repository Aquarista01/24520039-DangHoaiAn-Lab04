import { expect, test } from 'vitest';
import { selection } from './gallery.js';

test('reads a shared photo and category without discarding the other parameter', () => {
  expect(selection(new URLSearchParams('category=Space&photoId=moon'))).toEqual(
    { category: 'Space', photoId: 'moon' },
  );
  expect(selection(new URLSearchParams())).toEqual({
    category: 'All',
    photoId: null,
  });
});
