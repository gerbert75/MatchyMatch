/**
 * Test 1 – Puzzle data integrity
 *
 * Validates every puzzle in src/data/puzzles.js against the rules defined in
 * SPEC.md so that a bad data edit can never silently ship:
 *
 *  • Exactly 20 puzzles in the library
 *  • Each puzzle has exactly 5 categories
 *  • Each category uses one of the five allowed color IDs
 *  • Each category has exactly 4 words
 *  • Every word is a non-empty uppercase string
 *  • No word appears more than once within a single puzzle
 *  • No word appears in more than one puzzle across the whole library
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

// puzzles.js uses ES module `export const` — importable directly in Node ≥ 18
import { puzzles } from '../src/data/puzzles.js';

const REQUIRED_COLORS = ['yellow', 'green', 'blue', 'purple', 'pink'];
const EXPECTED_PUZZLE_COUNT = 20;
const CATEGORIES_PER_PUZZLE = 5;
const WORDS_PER_CATEGORY = 4;

describe('Puzzle library – data integrity', () => {

  it(`contains exactly ${EXPECTED_PUZZLE_COUNT} puzzles`, () => {
    assert.equal(
      puzzles.length,
      EXPECTED_PUZZLE_COUNT,
      `Expected ${EXPECTED_PUZZLE_COUNT} puzzles but found ${puzzles.length}`
    );
  });

  it('every puzzle has exactly 5 categories with the correct color IDs', () => {
    for (const puzzle of puzzles) {
      assert.equal(
        puzzle.categories.length,
        CATEGORIES_PER_PUZZLE,
        `Puzzle id=${puzzle.id} has ${puzzle.categories.length} categories (expected ${CATEGORIES_PER_PUZZLE})`
      );

      const colors = puzzle.categories.map(c => c.color).sort();
      assert.deepEqual(
        colors,
        [...REQUIRED_COLORS].sort(),
        `Puzzle id=${puzzle.id} has unexpected color set: [${colors}]`
      );
    }
  });

  it('every category has exactly 4 non-empty uppercase words', () => {
    for (const puzzle of puzzles) {
      for (const cat of puzzle.categories) {
        assert.equal(
          cat.words.length,
          WORDS_PER_CATEGORY,
          `Puzzle id=${puzzle.id} / category "${cat.color}" has ${cat.words.length} words (expected ${WORDS_PER_CATEGORY})`
        );

        for (const word of cat.words) {
          assert.ok(
            typeof word === 'string' && word.length > 0,
            `Puzzle id=${puzzle.id} / category "${cat.color}" contains an empty or non-string word`
          );
          assert.equal(
            word,
            word.toUpperCase(),
            `Puzzle id=${puzzle.id} / category "${cat.color}": word "${word}" is not uppercase`
          );
        }
      }
    }
  });

  it('no word is duplicated within a single puzzle', () => {
    for (const puzzle of puzzles) {
      const allWords = puzzle.categories.flatMap(c => c.words);
      const unique = new Set(allWords);
      assert.equal(
        unique.size,
        allWords.length,
        `Puzzle id=${puzzle.id} contains duplicate words: [${allWords.filter((w, i) => allWords.indexOf(w) !== i)}]`
      );
    }
  });

  it('no word appears in more than one puzzle across the whole library', () => {
    const seen = new Map(); // word -> puzzle id where first seen
    for (const puzzle of puzzles) {
      for (const word of puzzle.categories.flatMap(c => c.words)) {
        assert.ok(
          !seen.has(word),
          `Word "${word}" appears in both puzzle id=${seen.get(word)} and puzzle id=${puzzle.id}`
        );
        seen.set(word, puzzle.id);
      }
    }
  });

});
