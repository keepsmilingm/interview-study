import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboard(userId: string) {
    const now = new Date();
    const [questionCount, moduleCount, dueReviewCount, learnedCount, wrongCount, hotQuestions] = await Promise.all([
      this.prisma.question.count(),
      this.prisma.module.count(),
      this.prisma.userQuestionRecord.count({ where: { userId, nextReviewAt: { lte: now } } }),
      this.prisma.userQuestionRecord.count({ where: { userId } }),
      this.prisma.userQuestionRecord.count({ where: { userId, wrongCount: { gt: 0 } } }),
      this.prisma.question.findMany({
        where: { isHot: true },
        include: { module: true },
        take: 6,
        orderBy: { updatedAt: 'desc' }
      })
    ]);

    return {
      questionCount,
      moduleCount,
      dueReviewCount,
      learnedCount,
      wrongCount,
      streakDays: learnedCount > 0 ? 1 : 0,
      hotQuestions
    };
  }
}
