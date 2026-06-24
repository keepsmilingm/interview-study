import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CrawlerService } from './crawler.service';

@Controller('admin/crawler')
export class CrawlerController {
  constructor(private readonly crawlerService: CrawlerService) {}

  @Get('sources')
  getSources() {
    return this.crawlerService.getSources();
  }

  @Post('sources')
  createSource(@Body() body: { name: string; url: string; moduleId: string }) {
    return this.crawlerService.createSource(body);
  }

  @Get('jobs')
  getJobs() {
    return this.crawlerService.getJobs();
  }

  @Post('sources/:id/run')
  runSource(@Param('id') id: string) {
    return this.crawlerService.runSource(id);
  }

  @Post('run-url')
  runUrl(@Body() body: { url: string; moduleId: string; name?: string }) {
    return this.crawlerService.runUrl(body);
  }
}
