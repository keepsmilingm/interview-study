import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CrawlerJobStatus, Difficulty, QuestionType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { parseFetchedPage } from './page-parser';

@Injectable()
export class CrawlerService {
  constructor(private readonly prisma: PrismaService) {}

  getSources() {
    return this.prisma.crawlerSource.findMany({
      include: { module: true },
      orderBy: { updatedAt: 'desc' }
    });
  }

  getJobs() {
    return this.prisma.crawlerJob.findMany({
      include: { source: { include: { module: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100
    });
  }

  createSource(input: { name: string; url: string; moduleId: string }) {
    this.assertHttpUrl(input.url);
    return this.prisma.crawlerSource.create({
      data: {
        name: input.name,
        url: input.url,
        moduleId: input.moduleId
      },
      include: { module: true }
    });
  }

  async runSource(id: string) {
    const source = await this.prisma.crawlerSource.findUnique({ where: { id }, include: { module: true } });
    if (!source) {
      throw new NotFoundException('Crawler source not found');
    }
    return this.fetchAndCreateDrafts({ url: source.url, moduleId: source.moduleId, sourceId: source.id, name: source.name });
  }

  async runUrl(input: { url: string; moduleId: string; name?: string }) {
    return this.fetchAndCreateDrafts(input);
  }

  private assertHttpUrl(url: string) {
    try {
      const parsed = new URL(url);
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        throw new Error('invalid protocol');
      }
    } catch {
      throw new BadRequestException('Only http/https url is supported');
    }
  }

  private async fetchAndCreateDrafts(input: { url: string; moduleId: string; sourceId?: string; name?: string }) {
    this.assertHttpUrl(input.url);
    const job = await this.prisma.crawlerJob.create({
      data: {
        sourceId: input.sourceId,
        url: input.url,
        status: CrawlerJobStatus.PENDING
      }
    });

    try {
      const response = await fetch(input.url, {
        headers: {
          'user-agent': 'Mozilla/5.0 InterviewStudyBot/0.1'
        }
      });

      if (!response.ok) {
        throw new Error(`request failed with ${response.status}`);
      }

      const html = await response.text();
      const parsed = parseFetchedPage(html, input.url);
      const titles = parsed.questions.length > 0 ? parsed.questions : [parsed.title];
      const drafts = [];

      for (const title of titles.slice(0, 20)) {
        drafts.push(
          await this.prisma.questionDraft.create({
            data: {
              title,
              moduleId: input.moduleId,
              content: parsed.text || title,
              answer: '待人工完善：该题由自动抓取生成，请审核后补充标准答案。',
              analysis: `来源：${input.url}`,
              tags: ['自动抓取'],
              difficulty: Difficulty.MEDIUM,
              type: QuestionType.CONCEPT,
              codeBlocks: [],
              followUps: [],
              isHot: false,
              source: input.name ? `${input.name} - ${input.url}` : input.url
            },
            include: { module: true }
          })
        );
      }

      await this.prisma.crawlerJob.update({
        where: { id: job.id },
        data: {
          status: CrawlerJobStatus.SUCCESS,
          extractedCount: drafts.length,
          message: `created ${drafts.length} drafts`
        }
      });

      return { jobId: job.id, created: drafts };
    } catch (error) {
      await this.prisma.crawlerJob.update({
        where: { id: job.id },
        data: {
          status: CrawlerJobStatus.FAILED,
          message: error instanceof Error ? error.message.slice(0, 900) : 'unknown error'
        }
      });
      throw error;
    }
  }
}
