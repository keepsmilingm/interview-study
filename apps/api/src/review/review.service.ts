import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReviewService {
  constructor(private readonly prisma: PrismaService) {}

  getRules() {
    return this.prisma.reviewRule.findMany({ orderBy: { sort: 'asc' } });
  }

  createRule(data: { name: string; offsetValue: number; offsetUnit: string; sort: number }) {
    return this.prisma.reviewRule.create({
      data: {
        name: data.name,
        offsetValue: Number(data.offsetValue),
        offsetUnit: data.offsetUnit,
        sort: Number(data.sort),
        enabled: true
      }
    });
  }

  updateRule(
    id: string,
    data: { name?: string; offsetValue?: number; offsetUnit?: string; sort?: number; enabled?: boolean }
  ) {
    return this.prisma.reviewRule.update({
      where: { id },
      data
    });
  }

  getTodayReviews(userId: string) {
    return this.prisma.userQuestionRecord.findMany({
      where: {
        userId,
        nextReviewAt: { lte: new Date() }
      },
      include: { question: { include: { module: true } } },
      orderBy: { nextReviewAt: 'asc' },
      take: 30
    });
  }
}
