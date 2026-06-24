import { Body, Controller, Headers, Post } from '@nestjs/common';
import { StudyService } from './study.service';
import { MasteryFeedback } from '../review/review-scheduler';

@Controller('study')
export class StudyController {
  constructor(private readonly studyService: StudyService) {}

  @Post('answer')
  answerQuestion(@Body() body: { questionId: string; mastery: MasteryFeedback }, @Headers('x-user-id') userId = 'demo-user') {
    return this.studyService.answerQuestion({
      userId,
      questionId: body.questionId,
      mastery: body.mastery
    });
  }

  @Post('favorite')
  toggleFavorite(@Body() body: { questionId: string; favorite: boolean }, @Headers('x-user-id') userId = 'demo-user') {
    return this.studyService.toggleFavorite(userId, body.questionId, body.favorite);
  }
}
