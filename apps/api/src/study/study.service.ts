import { Injectable } from '@nestjs/common';
import { MasteryFeedback as PrismaMasteryFeedback } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { calculateNextReview, MasteryFeedback, ReviewOffsetUnit } from '../review/review-scheduler';

const masteryToPrisma: Record<MasteryFeedback, PrismaMasteryFeedback> = {
  perfect: PrismaMasteryFeedback.PERFECT,
  normal: PrismaMasteryFeedback.NORMAL,
  vague: PrismaMasteryFeedback.VAGUE,
  forgot: PrismaMasteryFeedback.FORGOT
};

@Injectable()
export class StudyService {
  constructor(private readonly prisma: PrismaService) {}

  async answerQuestion(input: { userId: string; questionId: string; mastery: MasteryFeedback }) {
    const [rules, existingRecord] = await Promise.all([
      this.prisma.reviewRule.findMany({ orderBy: { sort: 'asc' } }),
      this.prisma.userQuestionRecord.findUnique({
        where: { userId_questionId: { userId: input.userId, questionId: input.questionId } }
      })
    ]);

    const result = calculateNextReview({
      now: new Date(),
      currentStage: existingRecord?.reviewStage ?? 0,
      mastery: input.mastery,
      rules: rules.map((rule) => ({
        id: rule.id,
        offsetValue: rule.offsetValue,
        offsetUnit: rule.offsetUnit as ReviewOffsetUnit,
        enabled: rule.enabled,
        sort: rule.sort
      }))
    });

    const correctIncrement = input.mastery === 'perfect' || input.mastery === 'normal' ? 1 : 0;
    const wrongIncrement = input.mastery === 'vague' || input.mastery === 'forgot' ? 1 : 0;
    const masteryLevel = input.mastery === 'perfect' ? 5 : input.mastery === 'normal' ? 4 : input.mastery === 'vague' ? 2 : 1;

    return this.prisma.userQuestionRecord.upsert({
      where: { userId_questionId: { userId: input.userId, questionId: input.questionId } },
      create: {
        userId: input.userId,
        questionId: input.questionId,
        masteryLevel,
        reviewStage: result.nextStage,
        correctCount: correctIncrement,
        wrongCount: wrongIncrement,
        lastFeedback: masteryToPrisma[input.mastery],
        lastReviewedAt: new Date(),
        nextReviewAt: result.nextReviewAt
      },
      update: {
        masteryLevel,
        reviewStage: result.nextStage,
        correctCount: { increment: correctIncrement },
        wrongCount: { increment: wrongIncrement },
        lastFeedback: masteryToPrisma[input.mastery],
        lastReviewedAt: new Date(),
        nextReviewAt: result.nextReviewAt
      },
      include: { question: { include: { module: true } } }
    });
  }

  toggleFavorite(userId: string, questionId: string, favorite: boolean) {
    return this.prisma.userQuestionRecord.upsert({
      where: { userId_questionId: { userId, questionId } },
      create: { userId, questionId, favorite, masteryLevel: 0, reviewStage: 0 },
      update: { favorite }
    });
  }
}
