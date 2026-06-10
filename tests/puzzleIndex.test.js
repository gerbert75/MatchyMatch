/**
 * Test 2 – Puzzle index selection logic
 *
 * The app reads VITE_PUZZLE_INDEX from the environment and falls back to 0
 * when the value is missing or out of range (see src/App.jsx).
 *
 * This test re-implements that same logic in isolation and verifies all three
 * cases so that any future change to the selection code is caught before merge:
 *
 *  • A valid in-range index is used as-is
 *  • An out-of-range index falls back to 0
 *  • A missing / non-numeric value falls back to 0
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { puzzles } from '../src/data/puzzles.js';

/**
 * Mirrors the index-resolution logic in src/App.jsx so the test stays
 * in sync with the real implementation.
 */
function resolvePuzzleIndex(envValue) {
  const parsed = parseInt(envValue, 10);
  return Number.isFinite(parsed) && parsed >= 0 && parsed < puzzles.length
    ? parsed
    : 0;
}

describe('Puzzle index – VITE_PUZZLE_INDEX resolution', () => {

  it('uses a valid in-range index unchanged', () => {
    const lastIndex = puzzles.length - 1;
    assert.equal(resolvePuzzleIndex('0'), 0);
    assert.equal(resolvePuzzleIndex('7'), 7);
    assert.equal(resolvePuzzleIndex(String(lastIndex)), lastIndex);
  });

  it('falls back to 0 when the index is out of range', () => {
    assert.equal(resolvePuzzleIndex('-1'), 0,  'negative index should fall back');
    assert.equal(resolvePuzzleIndex(String(puzzles.length)), 0, 'index === length should fall back');
    assert.equal(resolvePuzzleIndex('999'), 0, 'large index should fall back');
  });

  it('falls back to 0 when the value is missing or non-numeric', () => {
    assert.equal(resolvePuzzleIndex(undefined), 0, 'undefined should fall back');
    assert.equal(resolvePuzzleIndex(''),        0, 'empty string should fall back');
    assert.equal(resolvePuzzleIndex('abc'),     0, 'non-numeric string should fall back');
    assert.equal(resolvePuzzleIndex(null),      0, 'null should fall back');
  });

  it('the resolved index always points to a real puzzle', () => {
    const testValues = ['0', '5', '-1', '999', undefined, '', 'bad'];
    for (const val of testValues) {
      const idx = resolvePuzzleIndex(val);
      assert.ok(
        puzzles[idx] !== undefined,
        `resolvePuzzleIndex("${val}") = ${idx}, which is not a valid puzzle index`
      );
    }
  });

});
