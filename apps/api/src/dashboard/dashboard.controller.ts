import { Controller, Get, Headers } from '@nestjs/common';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  getDashboard(@Headers('x-user-id') userId = 'demo-user') {
    return this.dashboardService.getDashboard(userId);
  }
}
