# MatchyMatch — CI Pipeline Tests

This document defines two automated tests that a CI pipeline session should run to validate the integrity of the MatchyMatch (Puzzlr) codebase before any deployment. Both tests are designed to be executed with **no browser** and **no runtime environment** — only Node.js and the project's existing dependencies are required.

---

## Prerequisites

```bash
npm install
```

---

## Test 1 — Puzzle Data Integrity

**Purpose:** Verify that every puzzle in `src/data/puzzles.js` conforms to the 5-group format defined in `SPEC.md`. This guards against malformed puzzle data reaching production and breaking the game board at runtime.

### What it checks

| Rule | Detail |
|------|--------|
| Puzzle count | Exactly **20** puzzles in the library |
| Category count | Each puzzle has exactly **5** categories |
| Word count | Each category has exactly **4** words |
| Required colors | Every puzzle contains one category for each of: `yellow`, `green`, `blue`, `purple`, `pink` |
| Word uniqueness | No word appears in more than one puzzle across the entire library |
| Word format | Every word is a non-empty string |

### Test script

Create the file `scripts/test-puzzle-data.js` and run it with `node scripts/test-puzzle-data.js`.

```js
// scripts/test-puzzle-data.js
import { puzzles } from '../src/data/puzzles.js';

const REQUIRED_COLORS  = ['yellow', 'green', 'blue', 'purple', 'pink'];
const EXPECTED_PUZZLES = 20;
const EXPECTED_CATS    = 5;
const EXPECTED_WORDS   = 4;

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅  ${message}`);
    passed++;
  } else {
    console.error(`  ❌  ${message}`);
    failed++;
  }
}

console.log('\n=== Test 1: Puzzle Data Integrity ===\n');

// 1a — Total puzzle count
assert(
  puzzles.length === EXPECTED_PUZZLES,
  `Puzzle count is ${EXPECTED_PUZZLES} (found ${puzzles.length})`
);

const allWords = [];

puzzles.forEach((puzzle, pi) => {
  const label = `Puzzle #${puzzle.id ?? pi + 1}`;

  // 1b — Category count
  assert(
    puzzle.categories.length === EXPECTED_CATS,
    `${label}: has ${EXPECTED_CATS} categories (found ${puzzle.categories.length})`
  );

  // 1c — Required colors present
  const colors = puzzle.categories.map((c) => c.color);
  REQUIRED_COLORS.forEach((color) => {
    assert(
      colors.includes(color),
      `${label}: contains a '${color}' category`
    );
  });

  puzzle.categories.forEach((cat) => {
    // 1d — Word count per category
    assert(
      cat.words.length === EXPECTED_WORDS,
      `${label} / ${cat.color}: has ${EXPECTED_WORDS} words (found ${cat.words.length})`
    );

    cat.words.forEach((word) => {
      // 1e — Word is a non-empty string
      assert(
        typeof word === 'string' && word.trim().length > 0,
        `${label} / ${cat.color}: word "${word}" is a non-empty string`
      );

      allWords.push({ word, puzzleId: puzzle.id ?? pi + 1 });
    });
  });
});

// 1f — Global word uniqueness
const wordMap = {};
allWords.forEach(({ word, puzzleId }) => {
  if (wordMap[word]) {
    assert(
      false,
      `Word uniqueness: "${word}" appears in both puzzle #${wordMap[word]} and puzzle #${puzzleId}`
    );
  } else {
    wordMap[word] = puzzleId;
  }
});
assert(
  Object.keys(wordMap).length === allWords.length,
  `Word uniqueness: all ${allWords.length} words across the library are unique`
);

console.log(`\nResult: ${passed} passed, ${failed} failed\n`);
if (failed > 0) process.exit(1);
```

### Expected output (all passing)

```
=== Test 1: Puzzle Data Integrity ===

  ✅  Puzzle count is 20 (found 20)
  ✅  Puzzle #1: has 5 categories (found 5)
  ✅  Puzzle #1: contains a 'yellow' category
  ... (one line per assertion)
  ✅  Word uniqueness: all 400 words across the library are unique

Result: N passed, 0 failed
```

### CI failure condition

The script exits with code `1` if any assertion fails, causing the pipeline to halt.

---

## Test 2 — Build & Lint Validation

**Purpose:** Confirm that the project lints cleanly and produces a valid production build, including the `pick-puzzle.js` pre-build step that writes `VITE_PUZZLE_INDEX` to `.env.production`. This catches import errors, JSX syntax issues, and Vite configuration regressions before they reach Netlify.

### What it checks

| Step | Command | Success condition |
|------|---------|-------------------|
| Dependency install | `npm ci` | Exit code `0` |
| ESLint | `npm run lint` | Exit code `0`, zero errors |
| Puzzle index generation | `node scripts/pick-puzzle.js` | Exit code `0`; `.env.production` written with a valid integer `0–19` |
| Production build | `npm run build` | Exit code `0`; `dist/` directory created and non-empty |

### Test script

Create the file `scripts/test-build.sh` and run it with `bash scripts/test-build.sh`.

```bash
#!/usr/bin/env bash
# scripts/test-build.sh
set -euo pipefail

echo ""
echo "=== Test 2: Build & Lint Validation ==="
echo ""

# ── Step 2a: clean install ────────────────────────────────────────────────────
echo "▶ Step 2a — npm ci (clean install)"
npm ci
echo "  ✅  Dependencies installed"

# ── Step 2b: lint ─────────────────────────────────────────────────────────────
echo ""
echo "▶ Step 2b — ESLint"
npm run lint
echo "  ✅  Lint passed with zero errors"

# ── Step 2c: puzzle index generation ─────────────────────────────────────────
echo ""
echo "▶ Step 2c — pick-puzzle.js"
node scripts/pick-puzzle.js

ENV_FILE=".env.production"
if [[ ! -f "$ENV_FILE" ]]; then
  echo "  ❌  .env.production was not created"
  exit 1
fi

PUZZLE_LINE=$(grep "^VITE_PUZZLE_INDEX=" "$ENV_FILE" || true)
if [[ -z "$PUZZLE_LINE" ]]; then
  echo "  ❌  VITE_PUZZLE_INDEX not found in .env.production"
  exit 1
fi

PUZZLE_INDEX="${PUZZLE_LINE#VITE_PUZZLE_INDEX=}"
if ! [[ "$PUZZLE_INDEX" =~ ^[0-9]+$ ]] || (( PUZZLE_INDEX < 0 || PUZZLE_INDEX > 19 )); then
  echo "  ❌  VITE_PUZZLE_INDEX value '${PUZZLE_INDEX}' is not an integer in range 0–19"
  exit 1
fi
echo "  ✅  .env.production written — VITE_PUZZLE_INDEX=${PUZZLE_INDEX}"

# ── Step 2d: production build ─────────────────────────────────────────────────
echo ""
echo "▶ Step 2d — Vite production build"
npm run build

if [[ ! -d "dist" ]] || [[ -z "$(ls -A dist)" ]]; then
  echo "  ❌  dist/ directory is missing or empty after build"
  exit 1
fi
echo "  ✅  dist/ created and non-empty"

echo ""
echo "Result: all build & lint steps passed"
echo ""
```

### Expected output (all passing)

```
=== Test 2: Build & Lint Validation ===

▶ Step 2a — npm ci (clean install)
  ✅  Dependencies installed

▶ Step 2b — ESLint
  ✅  Lint passed with zero errors

▶ Step 2c — pick-puzzle.js
[pick-puzzle] Selected puzzle index: 7
  ✅  .env.production written — VITE_PUZZLE_INDEX=7

▶ Step 2d — Vite production build
  ✅  dist/ created and non-empty

Result: all build & lint steps passed
```

### CI failure condition

`set -euo pipefail` causes the script to exit immediately with a non-zero code on any failed step, halting the pipeline.

---

## Running Both Tests Together

Add the following `test` script to `package.json` to run both tests in sequence:

```json
"scripts": {
  "test": "node scripts/test-puzzle-data.js && bash scripts/test-build.sh"
}
```

Then trigger both with:

```bash
npm test
```

---

## Suggested GitHub Actions Workflow

Place this file at `.github/workflows/ci.yml` to wire both tests into a CI pipeline automatically on every push and pull request:

```yaml
name: CI

on:
  push:
    branches: ["**"]
  pull_request:
    branches: ["**"]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: "npm"

      - name: Test 1 — Puzzle Data Integrity
        run: node scripts/test-puzzle-data.js

      - name: Test 2 — Build & Lint Validation
        run: bash scripts/test-build.sh
```

---

## Summary

| # | Test | Tooling | Catches |
|---|------|---------|---------|
| 1 | Puzzle Data Integrity | Node.js (no extra deps) | Wrong puzzle count, missing colors, bad word counts, duplicate words |
| 2 | Build & Lint Validation | npm, ESLint, Vite, bash | Syntax errors, lint violations, broken build pipeline, missing env var |
