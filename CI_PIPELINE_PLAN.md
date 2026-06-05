# CI Pipeline Plan

This document defines two small unit tests that can be wired into a GitHub Actions CI pipeline in a later session. Both tests use **Vitest** (already a compatible test runner with the project's Vite setup) and require **no additional runtime dependencies** beyond adding `vitest` as a dev dependency.

---

## Prerequisites (to complete before implementing the pipeline)

1. Install Vitest:
   ```bash
   npm install --save-dev vitest
   ```

2. Add test scripts to `package.json`:
   ```json
   "scripts": {
     "test":          "vitest run",
     "test:watch":    "vitest",
     "test:coverage": "vitest run --coverage"
   }
   ```

3. Update `vite.config.js` to register the test environment:
   ```js
   export default defineConfig({
     plugins: [react(), tailwindcss()],
     test: {
       environment: 'node',
       include: ['src/**/__tests__/**/*.test.{js,jsx}'],
     },
   })
   ```

4. Create the test directory:
   ```
   src/data/__tests__/
   ```

---

## Test 1 — Wordle Word List Integrity

**File:** `src/data/__tests__/wordleWords.test.js`

Validates that both `WORDLE_ANSWERS` and `ALL_VALID_WORDS` meet the strict format requirements the game depends on: uppercase-only, exactly 5 letters, no duplicates, and all answers present in the combined valid-words list.

```js
import { describe, it, expect } from 'vitest';
import { WORDLE_ANSWERS, ALL_VALID_WORDS } from '../wordleWords.js';

describe('WORDLE_ANSWERS', () => {
  it('contains only uppercase 5-letter words', () => {
    for (const word of WORDLE_ANSWERS) {
      expect(word).toMatch(/^[A-Z]{5}$/, `"${word}" is not a valid 5-letter uppercase word`);
    }
  });

  it('has no duplicate entries', () => {
    const unique = new Set(WORDLE_ANSWERS);
    expect(unique.size).toBe(WORDLE_ANSWERS.length);
  });
});

describe('ALL_VALID_WORDS', () => {
  it('contains only uppercase 5-letter words', () => {
    for (const word of ALL_VALID_WORDS) {
      expect(word).toMatch(/^[A-Z]{5}$/, `"${word}" is not a valid 5-letter uppercase word`);
    }
  });

  it('has no duplicate entries', () => {
    const unique = new Set(ALL_VALID_WORDS);
    expect(unique.size).toBe(ALL_VALID_WORDS.length);
  });

  it('contains every WORDLE_ANSWERS entry', () => {
    const validSet = new Set(ALL_VALID_WORDS);
    for (const answer of WORDLE_ANSWERS) {
      expect(validSet.has(answer)).toBe(true);
    }
  });
});
```

**What it catches:** non-5-letter words (e.g. `"WALRUS"`, `"TREMBLE"`, `"TUNDRA"` which are already present in the current data), lowercase entries, duplicates, and answers that are missing from the valid-guess pool.

---

## Test 2 — Trivia Questions Data Integrity

**File:** `src/data/__tests__/triviaQuestions.test.js`

Validates that every entry in `TRIVIA_QUESTIONS` has the required fields and that the `answer` key always points to a valid index within the `choices` array — preventing a situation where the correct answer can never be selected.

```js
import { describe, it, expect } from 'vitest';
import { TRIVIA_QUESTIONS } from '../triviaQuestions.js';

const VALID_ANSWER_KEYS = ['A', 'B', 'C', 'D'];

describe('TRIVIA_QUESTIONS', () => {
  it('is a non-empty array', () => {
    expect(Array.isArray(TRIVIA_QUESTIONS)).toBe(true);
    expect(TRIVIA_QUESTIONS.length).toBeGreaterThan(0);
  });

  it('every question has required fields: id, category, question, choices, answer', () => {
    for (const q of TRIVIA_QUESTIONS) {
      expect(q).toHaveProperty('id');
      expect(q).toHaveProperty('category');
      expect(q).toHaveProperty('question');
      expect(q).toHaveProperty('choices');
      expect(q).toHaveProperty('answer');
    }
  });

  it('every question has exactly 4 choices', () => {
    for (const q of TRIVIA_QUESTIONS) {
      expect(q.choices).toHaveLength(4);
    }
  });

  it('every answer key is one of A, B, C, or D', () => {
    for (const q of TRIVIA_QUESTIONS) {
      expect(VALID_ANSWER_KEYS).toContain(q.answer);
    }
  });

  it('every answer key maps to an existing choice (no out-of-range answer)', () => {
    const keyToIndex = { A: 0, B: 1, C: 2, D: 3 };
    for (const q of TRIVIA_QUESTIONS) {
      const idx = keyToIndex[q.answer];
      expect(q.choices[idx]).toBeDefined();
    }
  });

  it('has no duplicate question IDs', () => {
    const ids = TRIVIA_QUESTIONS.map(q => q.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });
});
```

**What it catches:** missing required fields, questions with fewer/more than 4 choices, answer keys outside `A–D`, and duplicate IDs that could cause React key collisions.

---

## GitHub Actions Workflow (to create in a later session)

Once the tests above are in place and passing locally, the following workflow file can be added at `.github/workflows/ci.yml`:

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  lint:
    name: Lint
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run lint

  test:
    name: Unit Tests
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm test
```

> **Note:** Workflow files require the `workflow` GitHub token scope. If a direct `git push` is rejected, create the file via the GitHub web UI or the GitHub API instead.

---

## Summary

| Test file | Data tested | Key assertions |
|---|---|---|
| `wordleWords.test.js` | `WORDLE_ANSWERS`, `ALL_VALID_WORDS` | 5-letter uppercase only, no duplicates, answers ⊆ valid words |
| `triviaQuestions.test.js` | `TRIVIA_QUESTIONS` | Required fields, 4 choices, valid answer key, no duplicate IDs |

Both tests are **pure data validation** — no DOM, no React, no network — so they run instantly in a Node environment and are ideal as fast CI gate checks.
