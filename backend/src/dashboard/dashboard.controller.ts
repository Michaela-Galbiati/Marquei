import { Controller, Get, UseGuards } from '@nestjs/common';

import { DashboardService } from './dashboard.service';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import { RolesGuard } from '../auth/guards/roles.guard';

import { Roles } from '../auth/roles.decorator';

@Controller('dashboard')
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  // =====================================================
  // MANAGER DASHBOARD
  // =====================================================
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MANAGER')
  @Get('manager')
  managerDashboard() {
    return this.dashboardService.managerDashboard();
  }
}
