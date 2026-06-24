export type ReviewOffsetUnit = 'minute' | 'hour' | 'day';
export type MasteryFeedback = 'perfect' | 'normal' | 'vague' | 'forgot';

export type ReviewRuleLike = {
  id: string;
  offsetValue: number;
  offsetUnit: ReviewOffsetUnit;
  sort: number;
  enabled: boolean;
};

export type CalculateNextReviewInput = {
  now: Date;
  currentStage: number;
  mastery: MasteryFeedback;
  rules: ReviewRuleLike[];
};

export type CalculateNextReviewResult = {
  nextStage: number;
  nextReviewAt: Date;
};

const unitToMs: Record<ReviewOffsetUnit, number> = {
  minute: 60 * 1000,
  hour: 60 * 60 * 1000,
  day: 24 * 60 * 60 * 1000
};

function addOffset(date: Date, rule: ReviewRuleLike): Date {
  return new Date(date.getTime() + rule.offsetValue * unitToMs[rule.offsetUnit]);
}

function getEnabledRules(rules: ReviewRuleLike[]): ReviewRuleLike[] {
  const enabledRules = rules
    .filter((rule) => rule.enabled)
    .sort((first, second) => first.sort - second.sort);

  if (enabledRules.length === 0) {
    throw new Error('At least one enabled review rule is required');
  }

  return enabledRules;
}

export function calculateNextReview(input: CalculateNextReviewInput): CalculateNextReviewResult {
  const rules = getEnabledRules(input.rules);
  const maxStage = rules.length - 1;

  if (input.mastery === 'forgot') {
    return {
      nextStage: 0,
      nextReviewAt: addOffset(input.now, rules[0])
    };
  }

  if (input.mastery === 'vague') {
    return {
      nextStage: Math.min(input.currentStage, maxStage),
      nextReviewAt: new Date(input.now.getTime() + 12 * unitToMs.hour)
    };
  }

  const nextStage = Math.min(input.currentStage + 1, maxStage);

  return {
    nextStage,
    nextReviewAt: addOffset(input.now, rules[nextStage])
  };
}
