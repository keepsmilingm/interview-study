import { describe, expect, it } from 'vitest';
import { calculateNextReview } from './review-scheduler';

const baseTime = new Date('2026-06-24T08:00:00.000Z');
const rules = [
  { id: 'r1', offsetValue: 5, offsetUnit: 'minute' as const, sort: 1, enabled: true },
  { id: 'r2', offsetValue: 30, offsetUnit: 'minute' as const, sort: 2, enabled: true },
  { id: 'r3', offsetValue: 1, offsetUnit: 'day' as const, sort: 3, enabled: true },
  { id: 'r4', offsetValue: 7, offsetUnit: 'day' as const, sort: 4, enabled: false }
];

describe('calculateNextReview', () => {
  it('advances to the next enabled custom review point when mastered', () => {
    const result = calculateNextReview({
      now: baseTime,
      currentStage: 0,
      mastery: 'perfect',
      rules
    });

    expect(result.nextStage).toBe(1);
    expect(result.nextReviewAt.toISOString()).toBe('2026-06-24T08:30:00.000Z');
  });

  it('resets to the first custom review point when forgotten', () => {
    const result = calculateNextReview({
      now: baseTime,
      currentStage: 2,
      mastery: 'forgot',
      rules
    });

    expect(result.nextStage).toBe(0);
    expect(result.nextReviewAt.toISOString()).toBe('2026-06-24T08:05:00.000Z');
  });

  it('keeps the same stage with a shorter retry when the answer is vague', () => {
    const result = calculateNextReview({
      now: baseTime,
      currentStage: 2,
      mastery: 'vague',
      rules
    });

    expect(result.nextStage).toBe(2);
    expect(result.nextReviewAt.toISOString()).toBe('2026-06-24T20:00:00.000Z');
  });
});
