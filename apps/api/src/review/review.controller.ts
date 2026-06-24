import { Body, Controller, Get, Headers, Param, Patch, Post } from '@nestjs/common';
import { ReviewService } from './review.service';

@Controller('review')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Get('today')
  getTodayReviews(@Headers('x-user-id') userId = 'demo-user') {
    return this.reviewService.getTodayReviews(userId);
  }

  @Get('rules')
  getRules() {
    return this.reviewService.getRules();
  }

  @Post('rules')
  createRule(@Body() body: { name: string; offsetValue: number; offsetUnit: string; sort: number }) {
    return this.reviewService.createRule(body);
  }

  @Patch('rules/:id')
  updateRule(
    @Param('id') id: string,
    @Body() body: { name?: string; offsetValue?: number; offsetUnit?: string; sort?: number; enabled?: boolean }
  ) {
    return this.reviewService.updateRule(id, body);
  }
}
