import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Difficulty, DraftStatus, Prisma, QuestionType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { normalizeQuestionImport } from './import-normalizer';
import { UpsertQuestionDto } from './admin.types';

type AdminQuestionQuery = {
  keyword?: string;
  moduleSlug?: string;
};

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  getQuestions(query: AdminQuestionQuery) {
    const where: Prisma.QuestionWhereInput = {};

    if (query.keyword) {
      where.OR = [{ title: { contains: query.keyword } }, { content: { contains: query.keyword } }];
    }

    if (query.moduleSlug) {
      where.module = { slug: query.moduleSlug };
    }

    return this.prisma.question.findMany({
      where,
      include: { module: true },
      orderBy: { updatedAt: 'desc' },
      take: 200
    });
  }

  async createQuestion(dto: UpsertQuestionDto) {
    const data = await this.toQuestionData(dto);
    return this.prisma.question.create({ data, include: { module: true } });
  }

  async updateQuestion(id: string, dto: UpsertQuestionDto) {
    const data = await this.toQuestionData(dto);
    return this.prisma.question.update({ where: { id }, data, include: { module: true } });
  }

  async deleteQuestion(id: string) {
    await this.prisma.userQuestionRecord.deleteMany({ where: { questionId: id } });
    await this.prisma.question.delete({ where: { id } });
    return { success: true };
  }

  getDrafts() {
    return this.prisma.questionDraft.findMany({
      include: { module: true },
      orderBy: [{ status: 'asc' }, { updatedAt: 'desc' }],
      take: 200
    });
  }

  async createDraft(dto: UpsertQuestionDto) {
    const data = await this.toDraftData(dto);
    return this.prisma.questionDraft.create({ data, include: { module: true } });
  }

  async publishDraft(id: string) {
    const draft = await this.prisma.questionDraft.findUnique({ where: { id } });
    if (!draft) {
      throw new NotFoundException('Draft not found');
    }

    if (draft.status === DraftStatus.PUBLISHED) {
      throw new BadRequestException('Draft already published');
    }

    const question = await this.prisma.question.create({
      data: {
        title: draft.title,
        content: draft.content,
        answer: draft.answer,
        analysis: draft.analysis,
        moduleId: draft.moduleId,
        tags: draft.tags as Prisma.InputJsonValue,
        difficulty: draft.difficulty,
        type: draft.type,
        codeBlocks: draft.codeBlocks as Prisma.InputJsonValue,
        followUps: draft.followUps as Prisma.InputJsonValue,
        isHot: draft.isHot,
        source: draft.source
      },
      include: { module: true }
    });

    await this.prisma.questionDraft.update({
      where: { id },
      data: { status: DraftStatus.PUBLISHED, publishedQuestionId: question.id }
    });

    return question;
  }

  async rejectDraft(id: string) {
    return this.prisma.questionDraft.update({
      where: { id },
      data: { status: DraftStatus.REJECTED },
      include: { module: true }
    });
  }

  async importJson(input: unknown[]) {
    const normalized = normalizeQuestionImport(input);
    const modules = await this.prisma.module.findMany();
    const moduleMap = new Map(modules.map((item) => [item.slug, item.id]));
    const created = [];
    const invalid = [...normalized.invalid];

    for (const item of normalized.valid) {
      const moduleId = moduleMap.get(item.moduleSlug);
      if (!moduleId) {
        invalid.push({ index: created.length, reason: `module ${item.moduleSlug} not found` });
        continue;
      }

      created.push(
        await this.prisma.questionDraft.create({
          data: {
            title: item.title,
            content: item.content,
            answer: item.answer,
            analysis: item.analysis,
            moduleId,
            tags: item.tags as Prisma.InputJsonValue,
            difficulty: item.difficulty,
            type: item.type,
            codeBlocks: item.codeBlocks as Prisma.InputJsonValue,
            followUps: item.followUps as Prisma.InputJsonValue,
            isHot: item.isHot,
            source: item.source ?? 'JSON 批量导入'
          },
          include: { module: true }
        })
      );
    }

    return { created, invalid };
  }

  private async resolveModuleId(dto: UpsertQuestionDto): Promise<string> {
    if (dto.moduleId) {
      return dto.moduleId;
    }

    if (dto.moduleSlug) {
      const module = await this.prisma.module.findUnique({ where: { slug: dto.moduleSlug } });
      if (module) {
        return module.id;
      }
    }

    throw new BadRequestException('moduleId or valid moduleSlug is required');
  }

  private async toQuestionData(dto: UpsertQuestionDto): Promise<Prisma.QuestionUncheckedCreateInput> {
    return {
      title: dto.title,
      content: dto.content,
      answer: dto.answer,
      analysis: dto.analysis,
      moduleId: await this.resolveModuleId(dto),
      tags: dto.tags ?? [],
      difficulty: dto.difficulty ?? Difficulty.MEDIUM,
      type: dto.type ?? QuestionType.CONCEPT,
      codeBlocks: dto.codeBlocks ?? [],
      followUps: dto.followUps ?? [],
      isHot: Boolean(dto.isHot),
      source: dto.source
    };
  }

  private async toDraftData(dto: UpsertQuestionDto): Promise<Prisma.QuestionDraftUncheckedCreateInput> {
    return {
      title: dto.title,
      content: dto.content,
      answer: dto.answer,
      analysis: dto.analysis,
      moduleId: await this.resolveModuleId(dto),
      tags: dto.tags ?? [],
      difficulty: dto.difficulty ?? Difficulty.MEDIUM,
      type: dto.type ?? QuestionType.CONCEPT,
      codeBlocks: dto.codeBlocks ?? [],
      followUps: dto.followUps ?? [],
      isHot: Boolean(dto.isHot),
      source: dto.source,
      status: DraftStatus.PENDING
    };
  }
}
