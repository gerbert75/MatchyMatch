import { describe, it, expect } from "vitest";
import { TRIVIA_QUESTIONS, LETTERS, pickQuestions } from "../triviaQuestions.js";

const VALID_ANSWER_KEYS = new Set(["A", "B", "C", "D"]);

describe("TRIVIA_QUESTIONS bank", () => {
  it("is a non-empty array", () => {
    expect(Array.isArray(TRIVIA_QUESTIONS)).toBe(true);
    expect(TRIVIA_QUESTIONS.length).toBeGreaterThan(0);
  });

  it("every question has required fields: id, category, question, choices, answer", () => {
    const missing = TRIVIA_QUESTIONS.filter(
      (q) =>
        q.id === undefined ||
        !q.category ||
        !q.question ||
        !Array.isArray(q.choices) ||
        !q.answer
    );
    expect(missing).toEqual([]);
  });

  it("every question has exactly 4 choices", () => {
    const bad = TRIVIA_QUESTIONS.filter((q) => q.choices.length !== 4);
    expect(bad).toEqual([]);
  });

  it("every answer key is one of A, B, C, or D", () => {
    const bad = TRIVIA_QUESTIONS.filter((q) => !VALID_ANSWER_KEYS.has(q.answer));
    expect(bad).toEqual([]);
  });

  it("every question has a unique id", () => {
    const ids = TRIVIA_QUESTIONS.map((q) => q.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it("no question or choice text is an empty string", () => {
    const bad = TRIVIA_QUESTIONS.filter(
      (q) =>
        q.question.trim() === "" ||
        q.choices.some((c) => c.trim() === "")
    );
    expect(bad).toEqual([]);
  });
});

describe("LETTERS constant", () => {
  it("equals ['A', 'B', 'C', 'D']", () => {
    expect(LETTERS).toEqual(["A", "B", "C", "D"]);
  });
});

describe("pickQuestions()", () => {
  it("returns the requested number of questions", () => {
    const result = pickQuestions(5);
    expect(result).toHaveLength(5);
  });

  it("defaults to 10 questions when called with no argument", () => {
    const result = pickQuestions();
    expect(result).toHaveLength(10);
  });

  it("returns no duplicate ids", () => {
    const result = pickQuestions(10);
    const ids = result.map((q) => q.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it("every returned question exists in the original bank", () => {
    const bankIds = new Set(TRIVIA_QUESTIONS.map((q) => q.id));
    const result = pickQuestions(10);
    result.forEach((q) => expect(bankIds.has(q.id)).toBe(true));
  });

  it("returns all questions when count equals bank size", () => {
    const result = pickQuestions(TRIVIA_QUESTIONS.length);
    expect(result).toHaveLength(TRIVIA_QUESTIONS.length);
  });
});
