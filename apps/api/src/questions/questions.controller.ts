import { Controller, Get, Param, Query } from '@nestjs/common';
import { QuestionsService } from './questions.service';

@Controller()
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  @Get('modules')
  getModules() {
    return this.questionsService.getModules();
  }

  @Get('questions')
  getQuestions(
    @Query('module') moduleSlug?: string,
    @Query('keyword') keyword?: string,
    @Query('difficulty') difficulty?: string
  ) {
    return this.questionsService.getQuestions({ moduleSlug, keyword, difficulty });
  }

  @Get('questions/:id')
  getQuestion(@Param('id') id: string) {
    return this.questionsService.getQuestion(id);
  }

  @Get('practice/random')
  getRandomQuestion(@Query('module') moduleSlug?: string) {
    return this.questionsService.getRandomQuestion(moduleSlug);
  }
}
