import { Injectable, NotFoundException } from '@nestjs/common';
import { Difficulty, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

type QuestionQuery = {
  moduleSlug?: string;
  keyword?: string;
  difficulty?: string;
};

@Injectable()
export class QuestionsService {
  constructor(private readonly prisma: PrismaService) {}

  getModules() {
    return this.prisma.module.findMany({
      orderBy: { sort: 'asc' },
      include: { _count: { select: { questions: true } } }
    });
  }

  async getQuestions(query: QuestionQuery) {
    const where: Prisma.QuestionWhereInput = {};

    if (query.moduleSlug) {
      where.module = { slug: query.moduleSlug };
    }

    if (query.keyword) {
      where.OR = [
        { title: { contains: query.keyword } },
        { content: { contains: query.keyword } },
        { analysis: { contains: query.keyword } }
      ];
    }

    if (query.difficulty && Object.values(Difficulty).includes(query.difficulty as Difficulty)) {
      where.difficulty = query.difficulty as Difficulty;
    }

    return this.prisma.question.findMany({
      where,
      orderBy: [{ isHot: 'desc' }, { updatedAt: 'desc' }],
      include: { module: true },
      take: 100
    });
  }

  async getQuestion(id: string) {
    const question = await this.prisma.question.findUnique({
      where: { id },
      include: { module: true }
    });

    if (!question) {
      throw new NotFoundException('Question not found');
    }

    return question;
  }

  async getRandomQuestion(moduleSlug?: string) {
    const questions = await this.getQuestions({ moduleSlug });

    if (questions.length === 0) {
      throw new NotFoundException('No question available');
    }

    const hotQuestions = questions.filter((question) => question.isHot);
    const pool = hotQuestions.length > 0 && Math.random() > 0.35 ? hotQuestions : questions;
    return pool[Math.floor(Math.random() * pool.length)];
  }
}
