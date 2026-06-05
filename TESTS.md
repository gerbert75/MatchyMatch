# MatchyMatch — Test Suite

This document defines the three core test cases for the MatchyMatch puzzle platform.
Each test is implemented as a Node.js script under `tests/` and is executed automatically
by the CI pipeline on every push and pull request.

---

## Test 1 — Word-Chain Puzzle Integrity

**File:** `tests/wordChainIntegrity.test.js`  
**Category:** Data Integrity  
**Scope:** `src/data/wordChainPuzzles.js`

### What it tests

Every puzzle in `WORD_CHAIN_PUZZLES` must satisfy two invariants:

| Rule | Description |
|------|-------------|
| **Single-letter diff** | Each consecutive pair of words in `solution` must differ by **exactly one** character position. |
| **Length consistency** | All words in a solution chain must share the **same length** as the `start` and `end` words. |

### Why it matters

The Word Chain game allows players to walk from `start` to `end` by changing one letter at a
time. A solution that skips two letters, or silently changes word length, would make a puzzle
unsolvable and break the game's validation logic.

### Pass criteria

- All 15 puzzles in `WORD_CHAIN_PUZZLES` pass both rules.
- Exit code `0` on success; non-zero on any failure.

### Example failure output

```
FAIL puzzle 4 — GASH -> GLOW  diff=2  (expected 1)
```

---

## Test 2 — Math Quiz Answer Correctness

**File:** `tests/mathQuizAnswers.test.js`  
**Category:** Data Correctness  
**Scope:** `src/data/mathQuizProblems.js`

### What it tests

Every problem in `mathProblems` is re-evaluated programmatically and its stored `answer`
field is compared against the computed result.

| Operator | Symbol in data | JS evaluation |
|----------|---------------|---------------|
| Addition | `+` | `a + b` |
| Subtraction | `−` | `a - b` |
| Multiplication | `×` | `a * b` |
| Division | `÷` | `a / b` |

### Why it matters

The Math Quiz game displays a question string and accepts a numeric answer. If a stored
`answer` value is wrong, the game will mark a correct player input as incorrect — a silent
data bug that degrades user trust.

### Pass criteria

- All 60 problems across tiers 1, 2, and 3 have a `answer` that matches the computed result.
- Each problem's `id` is unique (no duplicate IDs).
- Each problem has a valid `tier` value of `1`, `2`, or `3`.
- Exit code `0` on success; non-zero on any failure.

### Example failure output

```
FAIL t3-04 — "17 × 6"  stored=102  computed=102  ✓
FAIL t2-05 — "7 × 8"   stored=56   computed=56   ✓
...
FAIL t1-11 — "30 − 13" stored=17   computed=17   ✓
```

---

## Test 3 — Trivia Question Schema Validation

**File:** `tests/triviaSchema.test.js`  
**Category:** Schema / Structural Validation  
**Scope:** `src/data/triviaQuestions.js`

### What it tests

Every entry in `TRIVIA_QUESTIONS` is validated against the expected schema:

| Field | Type | Rule |
|-------|------|------|
| `id` | `number` | Unique, sequential starting from 1 |
| `category` | `string` | Non-empty |
| `question` | `string` | Non-empty |
| `choices` | `string[]` | Exactly 4 elements, each non-empty |
| `answer` | `string` | Must be one of `"A"`, `"B"`, `"C"`, `"D"` |

Additionally, the `answer` letter is verified to be a **valid index** into the `choices`
array (i.e., `"A"` → index 0, `"B"` → index 1, etc.) so that the correct answer always
resolves to a real choice string.

### Why it matters

The Trivia game renders `choices[answerIndex]` as the correct answer highlight. A missing
choice, an out-of-range answer letter, or a duplicate `id` would cause a runtime crash or
silently display the wrong answer.

### Pass criteria

- All 80 questions pass every schema rule listed above.
- No duplicate `id` values exist.
- Exit code `0` on success; non-zero on any failure.

### Example failure output

```
FAIL question id=45 — answer "C" maps to index 2, but choices has only 2 entries
FAIL question id=72 — duplicate id detected
```

---

## Running the Tests Locally

```bash
# Install dependencies (first time only)
npm install

# Run all three tests
npm test

# Run a single test
node tests/wordChainIntegrity.test.js
node tests/mathQuizAnswers.test.js
node tests/triviaSchema.test.js
```

> **Note:** The tests use only Node.js built-ins and the project's own data files —
> no additional test framework is required.

---

## CI Integration

All three tests are executed automatically via **GitHub Actions** (`.github/workflows/ci.yml`)
on every `push` and `pull_request` targeting the `main` branch.
The pipeline also runs `npm run lint` and `npm run build` so that linting errors and broken
builds are caught in the same workflow.

See `.github/workflows/ci.yml` for the full pipeline definition.
