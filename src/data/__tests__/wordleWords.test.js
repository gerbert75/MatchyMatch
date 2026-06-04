import { describe, it, expect } from "vitest";
import { WORDLE_ANSWERS, ALL_VALID_WORDS } from "../wordleWords.js";

describe("WORDLE_ANSWERS", () => {
  it("is a non-empty array", () => {
    expect(Array.isArray(WORDLE_ANSWERS)).toBe(true);
    expect(WORDLE_ANSWERS.length).toBeGreaterThan(0);
  });

  it("every answer is exactly 5 characters long", () => {
    const bad = WORDLE_ANSWERS.filter((w) => w.length !== 5);
    expect(bad).toEqual([]);
  });

  it("every answer is uppercase letters only", () => {
    const bad = WORDLE_ANSWERS.filter((w) => !/^[A-Z]{5}$/.test(w));
    expect(bad).toEqual([]);
  });

  it("contains no duplicate answers", () => {
    const unique = new Set(WORDLE_ANSWERS);
    expect(unique.size).toBe(WORDLE_ANSWERS.length);
  });
});

describe("ALL_VALID_WORDS", () => {
  it("is a non-empty array", () => {
    expect(Array.isArray(ALL_VALID_WORDS)).toBe(true);
    expect(ALL_VALID_WORDS.length).toBeGreaterThan(0);
  });

  it("contains every answer word", () => {
    const validSet = new Set(ALL_VALID_WORDS);
    const missing = WORDLE_ANSWERS.filter((w) => !validSet.has(w));
    expect(missing).toEqual([]);
  });

  it("has no duplicates", () => {
    const unique = new Set(ALL_VALID_WORDS);
    expect(unique.size).toBe(ALL_VALID_WORDS.length);
  });

  it("every word is exactly 5 uppercase letters", () => {
    const bad = ALL_VALID_WORDS.filter((w) => !/^[A-Z]{5}$/.test(w));
    expect(bad).toEqual([]);
  });

  it("is at least as large as WORDLE_ANSWERS", () => {
    expect(ALL_VALID_WORDS.length).toBeGreaterThanOrEqual(WORDLE_ANSWERS.length);
  });
});
