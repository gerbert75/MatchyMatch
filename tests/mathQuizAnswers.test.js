/**
 * Test 2 — Math Quiz Answer Correctness
 *
 * Verifies that every problem in mathProblems:
 *   1. Has a stored `answer` that matches the computed arithmetic result.
 *   2. Has a unique `id`.
 *   3. Has a valid `tier` value (1, 2, or 3).
 */

import { mathProblems } from '../src/data/mathQuizProblems.js';

let passed = 0;
let failed = 0;

/**
 * Parse a question string like "12 × 7" or "48 ÷ 6" and return the numeric result.
 * Supports: +  −  ×  ÷
 * Returns NaN if the expression cannot be parsed.
 */
function evaluate(question) {
  // Normalise Unicode operators to ASCII equivalents
  const normalised = question
    .replace(/−/g, '-')   // U+2212 MINUS SIGN  → hyphen-minus
    .replace(/×/g, '*')   // U+00D7 MULTIPLICATION SIGN → asterisk
    .replace(/÷/g, '/');  // U+00F7 DIVISION SIGN → slash

  const match = normalised.match(/^\s*(-?\d+(?:\.\d+)?)\s*([+\-*/])\s*(-?\d+(?:\.\d+)?)\s*$/);
  if (!match) return NaN;

  const a = parseFloat(match[1]);
  const op = match[2];
  const b = parseFloat(match[3]);

  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '*': return a * b;
    case '/': return b !== 0 ? a / b : NaN;
    default:  return NaN;
  }
}

// ── Check 1: unique IDs ──────────────────────────────────────────────────────
const seenIds = new Set();
for (const problem of mathProblems) {
  if (seenIds.has(problem.id)) {
    console.error(`FAIL — duplicate id "${problem.id}"`);
    failed++;
  } else {
    seenIds.add(problem.id);
  }
}

// ── Check 2: valid tier + correct answer ─────────────────────────────────────
const validTiers = new Set([1, 2, 3]);

for (const problem of mathProblems) {
  const { id, question, answer, tier } = problem;
  let problemPassed = true;

  // Tier validation
  if (!validTiers.has(tier)) {
    console.error(`FAIL ${id} — invalid tier "${tier}" (must be 1, 2, or 3)`);
    problemPassed = false;
  }

  // Answer correctness
  const computed = evaluate(question);
  if (isNaN(computed)) {
    console.error(`FAIL ${id} — could not parse question "${question}"`);
    problemPassed = false;
  } else if (computed !== answer) {
    console.error(
      `FAIL ${id} — "${question}"  stored=${answer}  computed=${computed}`
    );
    problemPassed = false;
  }

  if (problemPassed) {
    console.log(`PASS ${id} — "${question}" = ${answer}`);
    passed++;
  } else {
    failed++;
  }
}

console.log(`\nMath Quiz Answers: ${passed} passed, ${failed} failed`);

if (failed > 0) {
  process.exit(1);
}
