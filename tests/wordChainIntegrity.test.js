/**
 * Test 1 — Word-Chain Puzzle Integrity
 *
 * Verifies that every puzzle in WORD_CHAIN_PUZZLES satisfies:
 *   1. Each consecutive pair of words in `solution` differs by exactly 1 character.
 *   2. All words in the solution share the same length as start/end.
 */

import { WORD_CHAIN_PUZZLES } from '../src/data/wordChainPuzzles.js';

let passed = 0;
let failed = 0;

/**
 * Count the number of character positions that differ between two strings.
 * Returns 999 if the strings have different lengths.
 */
function diffCount(a, b) {
  if (a.length !== b.length) return 999;
  let d = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) d++;
  }
  return d;
}

for (const puzzle of WORD_CHAIN_PUZZLES) {
  const { id, start, end, solution } = puzzle;
  let puzzlePassed = true;

  // Rule 1 — all words must have the same length as start
  const expectedLen = start.length;
  for (const word of solution) {
    if (word.length !== expectedLen) {
      console.error(
        `FAIL puzzle ${id} — word "${word}" has length ${word.length}, expected ${expectedLen}`
      );
      puzzlePassed = false;
    }
  }

  // Rule 2 — first word must equal start, last must equal end
  if (solution[0] !== start) {
    console.error(
      `FAIL puzzle ${id} — solution[0] is "${solution[0]}", expected start="${start}"`
    );
    puzzlePassed = false;
  }
  if (solution[solution.length - 1] !== end) {
    console.error(
      `FAIL puzzle ${id} — solution[last] is "${solution[solution.length - 1]}", expected end="${end}"`
    );
    puzzlePassed = false;
  }

  // Rule 3 — each consecutive pair must differ by exactly 1 letter
  for (let i = 1; i < solution.length; i++) {
    const diff = diffCount(solution[i - 1], solution[i]);
    if (diff !== 1) {
      console.error(
        `FAIL puzzle ${id} — "${solution[i - 1]}" -> "${solution[i]}"  diff=${diff}  (expected 1)`
      );
      puzzlePassed = false;
    }
  }

  if (puzzlePassed) {
    console.log(
      `PASS puzzle ${id} — ${start} -> ${end}  steps: ${solution.length - 1}`
    );
    passed++;
  } else {
    failed++;
  }
}

console.log(`\nWord-Chain Integrity: ${passed} passed, ${failed} failed`);

if (failed > 0) {
  process.exit(1);
}
