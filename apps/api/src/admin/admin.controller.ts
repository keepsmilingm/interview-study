import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { AdminService } from './admin.service';
import { UpsertQuestionDto } from './admin.types';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('questions')
  getQuestions(@Query('keyword') keyword?: string, @Query('module') moduleSlug?: string) {
    return this.adminService.getQuestions({ keyword, moduleSlug });
  }

  @Post('questions')
  createQuestion(@Body() body: UpsertQuestionDto) {
    return this.adminService.createQuestion(body);
  }

  @Patch('questions/:id')
  updateQuestion(@Param('id') id: string, @Body() body: UpsertQuestionDto) {
    return this.adminService.updateQuestion(id, body);
  }

  @Delete('questions/:id')
  deleteQuestion(@Param('id') id: string) {
    return this.adminService.deleteQuestion(id);
  }

  @Get('drafts')
  getDrafts() {
    return this.adminService.getDrafts();
  }

  @Post('drafts')
  createDraft(@Body() body: UpsertQuestionDto) {
    return this.adminService.createDraft(body);
  }

  @Post('drafts/:id/publish')
  publishDraft(@Param('id') id: string) {
    return this.adminService.publishDraft(id);
  }

  @Post('drafts/:id/reject')
  rejectDraft(@Param('id') id: string) {
    return this.adminService.rejectDraft(id);
  }

  @Post('imports/json')
  importJson(@Body() body: { items: unknown[] }) {
    return this.adminService.importJson(body.items);
  }
}
