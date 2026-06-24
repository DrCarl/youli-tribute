import { describe, it, expect } from 'vitest';
import { getQuestions, isCorrect, tierFor } from '../src/lib/quiz.js';

describe('quiz', () => {
  it('exposes 8 questions, each with a valid answer index', () => {
    const qs = getQuestions();
    expect(qs).toHaveLength(8);
    qs.forEach((q) => {
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.options.length);
    });
  });

  it('isCorrect compares chosen option to answer', () => {
    expect(isCorrect(0, 1)).toBe(false);
    expect(isCorrect(1, 1)).toBe(true);
  });

  it('tierFor returns the highest tier whose min <= score', () => {
    expect(tierFor(0).label).toBe('刚起步');
    expect(tierFor(6).label).toBe('有内味了');
    expect(tierFor(8).label).toBe('大王亲传');
  });
});
