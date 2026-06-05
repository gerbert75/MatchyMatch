/**
 * Test 3 — Trivia Question Schema Validation
 *
 * Verifies that every entry in TRIVIA_QUESTIONS:
 *   1. Has a unique numeric `id`.
 *   2. Has a non-empty string `category`.
 *   3. Has a non-empty string `question`.
 *   4. Has a `choices` array of exactly 4 non-empty strings.
 *   5. Has an `answer` that is one of "A", "B", "C", "D".
 *   6. The `answer` letter resolves to a valid (non-empty) entry in `choices`.
 */

import { TRIVIA_QUESTIONS } from '../src/data/triviaQuestions.js';

let passed = 0;
let failed = 0;

const VALID_ANSWERS = new Set(['A', 'B', 'C', 'D']);

/** Map answer letter to zero-based choices index */
const ANSWER_INDEX = { A: 0, B: 1, C: 2, D: 3 };

// ── Duplicate ID check ───────────────────────────────────────────────────────
const seenIds = new Set();
for (const q of TRIVIA_QUESTIONS) {
  if (seenIds.has(q.id)) {
    console.error(`FAIL — duplicate id=${q.id}`);
    failed++;
  } else {
    seenIds.add(q.id);
  }
}

// ── Per-question schema checks ───────────────────────────────────────────────
for (const q of TRIVIA_QUESTIONS) {
  const { id, category, question, choices, answer } = q;
  let questionPassed = true;

  // category
  if (typeof category !== 'string' || category.trim() === '') {
    console.error(`FAIL id=${id} — "category" must be a non-empty string`);
    questionPassed = false;
  }

  // question text
  if (typeof question !== 'string' || question.trim() === '') {
    console.error(`FAIL id=${id} — "question" must be a non-empty string`);
    questionPassed = false;
  }

  // choices array
  if (!Array.isArray(choices)) {
    console.error(`FAIL id=${id} — "choices" must be an array`);
    questionPassed = false;
  } else {
    if (choices.length !== 4) {
      console.error(
        `FAIL id=${id} — "choices" must have exactly 4 entries (found ${choices.length})`
      );
      questionPassed = false;
    }
    choices.forEach((choice, i) => {
      if (typeof choice !== 'string' || choice.trim() === '') {
        console.error(
          `FAIL id=${id} — choices[${i}] must be a non-empty string (got "${choice}")`
        );
        questionPassed = false;
      }
    });
  }

  // answer letter
  if (!VALID_ANSWERS.has(answer)) {
    console.error(
      `FAIL id=${id} — "answer" must be A, B, C, or D (got "${answer}")`
    );
    questionPassed = false;
  } else {
    // answer must resolve to a real choice
    const idx = ANSWER_INDEX[answer];
    if (!Array.isArray(choices) || idx >= choices.length || !choices[idx]?.trim()) {
      console.error(
        `FAIL id=${id} — answer "${answer}" maps to index ${idx}, but choices[${idx}] is missing or empty`
      );
      questionPassed = false;
    }
  }

  if (questionPassed) {
    console.log(`PASS id=${id} — [${category}] "${question.slice(0, 50)}..."`);
    passed++;
  } else {
    failed++;
  }
}

console.log(`\nTrivia Schema: ${passed} passed, ${failed} failed`);

if (failed > 0) {
  process.exit(1);
}
