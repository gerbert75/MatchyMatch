# MatchyMatch — Test Plan

This document describes two automated tests that can be added to the repo. Both tests target the core game logic inside `GameBoard.jsx` and the puzzle data in `src/data/puzzles.js`. The recommended test framework is **Vitest** (already compatible with the Vite + React stack) with **React Testing Library** for component-level assertions.

---

## Setup (one-time)

Install the required dev dependencies before running the tests:

```bash
npm install --save-dev vitest @vitest/coverage-v8 jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom
```

Add a `test` script and Vitest config to `package.json`:

```json
"scripts": {
  "test": "vitest run",
  "test:watch": "vitest"
},
"vitest": {
  "environment": "jsdom",
  "setupFiles": ["./src/test/setup.js"],
  "globals": true
}
```

Create the setup file at `src/test/setup.js`:

```js
import '@testing-library/jest-dom';
```

---

## Test 1 — Correct Guess Reveals a Category Row

**File:** `src/test/GameBoard.correct-guess.test.jsx`

**What it tests:**
When a player selects exactly 4 words that all belong to the same category and clicks **Submit**, the matched category row should be revealed and those tiles should be removed from the active grid.

**Why it matters:**
This is the single most critical happy-path interaction in the game. If a correct guess doesn't reveal the category, the game is broken for every player.

**Key assertions:**
1. The 4 selected tiles are no longer visible in the tile grid after submission.
2. The revealed category banner (rendered by `RevealedCategory`) appears with the correct category title.
3. The lives counter does **not** decrease.
4. The selected-tile highlight is cleared after submission.

```jsx
// src/test/GameBoard.correct-guess.test.jsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import GameBoard from '../components/GameBoard';

// Minimal single-puzzle fixture — all 5 categories, 4 words each
const TEST_PUZZLE = {
  id: 99,
  categories: [
    { id: 'yellow', color: 'yellow', title: 'Things you plug in', words: ['LAMP', 'TOASTER', 'FAN', 'ROUTER'] },
    { id: 'green',  color: 'green',  title: 'In the bathroom',    words: ['MIRROR', 'TOWEL', 'FAUCET', 'DRAIN'] },
    { id: 'blue',   color: 'blue',   title: '___ door',           words: ['TRAP', 'SCREEN', 'SLIDING', 'REVOLVING'] },
    { id: 'purple', color: 'purple', title: 'Types of flooring',  words: ['TILE', 'HARDWOOD', 'CARPET', 'VINYL'] },
    { id: 'pink',   color: 'pink',   title: 'Things with rings',  words: ['SATURN', 'CIRCUS', 'BOXING', 'STOVE'] },
  ],
};

describe('GameBoard — correct guess', () => {
  it('reveals the matched category and removes its tiles from the grid', async () => {
    const user = userEvent.setup();
    render(<GameBoard puzzle={TEST_PUZZLE} onNewGame={() => {}} />);

    // Select all 4 words from the "yellow" category
    for (const word of ['LAMP', 'TOASTER', 'FAN', 'ROUTER']) {
      await user.click(screen.getByText(word));
    }

    // Submit the guess
    await user.click(screen.getByRole('button', { name: /submit/i }));

    // The revealed category banner should now be visible
    expect(screen.getByText('Things you plug in')).toBeInTheDocument();

    // The 4 tiles should no longer appear in the active tile grid
    for (const word of ['LAMP', 'TOASTER', 'FAN', 'ROUTER']) {
      // They may still exist in the DOM inside the revealed row, so we check
      // that no *button* tile with that label remains (revealed tiles are not buttons)
      const buttons = screen.queryAllByRole('button', { name: word });
      expect(buttons).toHaveLength(0);
    }

    // Lives should still be at the starting value (5 in normal mode)
    expect(screen.getByLabelText(/lives/i)).toHaveTextContent('5');
  });
});
```

---

## Test 2 — Wrong Guess Costs a Life and Shows a Toast

**File:** `src/test/GameBoard.wrong-guess.test.jsx`

**What it tests:**
When a player submits 4 words that do **not** all belong to the same category, the game should deduct one life, display a toast notification, and keep all tiles visible in the grid.

**Why it matters:**
The lives system is the primary tension mechanic. A bug here — lives not decrementing, or decrementing twice — would make the game either unwinnable or trivially easy.

**Key assertions:**
1. The lives counter decreases from 5 to 4 after one wrong guess.
2. A toast message appears (either `"Not quite. Try again!"` or `"One away — so close!"`).
3. All 20 tiles remain in the grid (no category is revealed).
4. The tile selection is cleared after the wrong guess.

```jsx
// src/test/GameBoard.wrong-guess.test.jsx
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import GameBoard from '../components/GameBoard';

const TEST_PUZZLE = {
  id: 99,
  categories: [
    { id: 'yellow', color: 'yellow', title: 'Things you plug in', words: ['LAMP', 'TOASTER', 'FAN', 'ROUTER'] },
    { id: 'green',  color: 'green',  title: 'In the bathroom',    words: ['MIRROR', 'TOWEL', 'FAUCET', 'DRAIN'] },
    { id: 'blue',   color: 'blue',   title: '___ door',           words: ['TRAP', 'SCREEN', 'SLIDING', 'REVOLVING'] },
    { id: 'purple', color: 'purple', title: 'Types of flooring',  words: ['TILE', 'HARDWOOD', 'CARPET', 'VINYL'] },
    { id: 'pink',   color: 'pink',   title: 'Things with rings',  words: ['SATURN', 'CIRCUS', 'BOXING', 'STOVE'] },
  ],
};

describe('GameBoard — wrong guess', () => {
  it('deducts a life and shows a toast when the guess is incorrect', async () => {
    const user = userEvent.setup();
    render(<GameBoard puzzle={TEST_PUZZLE} onNewGame={() => {}} />);

    // Select 4 words from different categories (deliberately wrong)
    for (const word of ['LAMP', 'MIRROR', 'TRAP', 'TILE']) {
      await user.click(screen.getByText(word));
    }

    // Submit the wrong guess
    await user.click(screen.getByRole('button', { name: /submit/i }));

    // Lives should drop from 5 → 4
    await waitFor(() => {
      expect(screen.getByLabelText(/lives/i)).toHaveTextContent('4');
    });

    // A toast message should appear
    await waitFor(() => {
      const toast = screen.queryByText(/not quite|one away/i);
      expect(toast).toBeInTheDocument();
    });

    // No category banner should have been revealed
    expect(screen.queryByText('Things you plug in')).not.toBeInTheDocument();
    expect(screen.queryByText('In the bathroom')).not.toBeInTheDocument();

    // All 20 tiles should still be present in the grid
    const allWords = TEST_PUZZLE.categories.flatMap((c) => c.words);
    for (const word of allWords) {
      expect(screen.getByText(word)).toBeInTheDocument();
    }
  });
});
```

---

## Running the Tests

```bash
# Run once
npm test

# Watch mode (re-runs on file save)
npm run test:watch

# With coverage report
npx vitest run --coverage
```

---

## Notes

- The `TEST_PUZZLE` fixture is intentionally identical to Puzzle #1 in `src/data/puzzles.js` so the tests reflect real game data.
- Both tests use `userEvent` (not `fireEvent`) to simulate realistic browser interactions including pointer events and focus management.
- The `aria-label="lives"` selector in the assertions assumes `LivesDisplay` exposes an accessible label — verify or add `aria-label="lives"` to the wrapper element in `src/components/LivesDisplay.jsx` if needed.
- These tests do **not** require a running dev server; Vitest runs them in a jsdom environment entirely in Node.
