# MatchyMatch — Proposed Tests

Two small unit tests that can be added to the repo to cover core game logic.

---

## Test 1 — `shuffleArray` returns all original items

**File to create:** `src/components/__tests__/GameBoard.test.js`

**What it tests:**  
The `shuffleArray` helper used inside `GameBoard.jsx` is responsible for randomising the tile order at game start and on every Shuffle button press. This test verifies that the function never drops or duplicates words — i.e. the output always contains exactly the same items as the input, regardless of order.

**Why it matters:**  
If `shuffleArray` accidentally lost or duplicated a tile, a category would become unsolvable (or double-solvable), silently breaking the game with no visible error.

### Test code

```js
// src/components/__tests__/GameBoard.test.js
import { describe, it, expect } from 'vitest';

// Copy of the helper from GameBoard.jsx (or export it from a utils file)
function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

describe('shuffleArray', () => {
  it('returns an array with the same items as the input', () => {
    const input = ['LAMP', 'TOASTER', 'FAN', 'ROUTER', 'MIRROR'];
    const result = shuffleArray(input);

    // Same length
    expect(result).toHaveLength(input.length);

    // Every original item is still present
    input.forEach((item) => {
      expect(result).toContain(item);
    });

    // No extra items were added
    result.forEach((item) => {
      expect(input).toContain(item);
    });
  });
});
```

### How to run

```bash
npx vitest run src/components/__tests__/GameBoard.test.js
```

---

## Test 2 — Puzzle data structure is valid for all 20 puzzles

**File to create:** `src/data/__tests__/puzzles.test.js`

**What it tests:**  
Iterates over every puzzle in `puzzles.js` and asserts that each one conforms to the schema required by `GameBoard.jsx`:

- Exactly **5 categories** per puzzle.
- Each category has the required fields: `id`, `color`, `title`, and `words`.
- Each `words` array contains exactly **4 uppercase strings**.
- The five category colours are exactly `yellow`, `green`, `blue`, `purple`, and `pink` (no missing or duplicate colours).

**Why it matters:**  
The game logic in `GameBoard.jsx` hard-codes assumptions about 5 groups of 4 words. A malformed puzzle entry (e.g. a category with 3 words, or a missing `pink` tier) would cause a silent gameplay bug — the win condition would never trigger, or the grid would render with the wrong number of tiles.

### Test code

```js
// src/data/__tests__/puzzles.test.js
import { describe, it, expect } from 'vitest';
import { puzzles } from '../puzzles';

const REQUIRED_COLORS = ['yellow', 'green', 'blue', 'purple', 'pink'];

describe('puzzles data', () => {
  it('every puzzle has exactly 5 categories, each with 4 uppercase words', () => {
    puzzles.forEach((puzzle) => {
      // Must have exactly 5 categories
      expect(puzzle.categories).toHaveLength(5);

      puzzle.categories.forEach((cat) => {
        // Required fields exist
        expect(cat).toHaveProperty('id');
        expect(cat).toHaveProperty('color');
        expect(cat).toHaveProperty('title');
        expect(cat).toHaveProperty('words');

        // Exactly 4 words
        expect(cat.words).toHaveLength(4);

        // Every word is a non-empty uppercase string
        cat.words.forEach((word) => {
          expect(typeof word).toBe('string');
          expect(word.length).toBeGreaterThan(0);
          expect(word).toBe(word.toUpperCase());
        });
      });

      // All five required colours are present (no duplicates, no missing)
      const colors = puzzle.categories.map((c) => c.color).sort();
      expect(colors).toEqual([...REQUIRED_COLORS].sort());
    });
  });
});
```

### How to run

```bash
npx vitest run src/data/__tests__/puzzles.test.js
```

---

## Setup note

Neither test requires any additional dependencies — Vitest is already listed in `package.json`. If a `test` script is not yet defined, add the following to the `scripts` section:

```json
"test": "vitest run"
```

Then run both tests together with:

```bash
npm test
```
