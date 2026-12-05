import { expect, test } from 'vitest';
import { matrix, remainingSeconds, validateAppeal } from './tribunal.js';

test('derives sanction difference and clamps expired absolute deadlines', () => {
  expect(matrix(30, 10)).toEqual({ difference: 20, ratio: 3 });
  expect(remainingSeconds(2100, 1101)).toBe(1);
  expect(remainingSeconds(2100, 9000)).toBe(0);
});
test('requires a valid ground and substantive statement', () => {
  expect(
    Object.keys(validateAppeal({ ground: 'unknown', statement: '   ' })),
  ).toEqual(['ground', 'statement']);
  expect(
    validateAppeal({
      ground: 'New evidence',
      statement: 'A second replay records a different sequence.',
    }),
  ).toEqual({});
});
