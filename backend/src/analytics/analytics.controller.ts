import { Controller, Get, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AnalyticsService } from './analytics.service';

@ApiTags('analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @Roles(UserRole.ADMIN)
  dashboard() {
    return this.analyticsService.getAdminDashboard();
  }

  @Get('my')
  @Roles(UserRole.ADMIN, UserRole.SUPPLIER, UserRole.STORE)
  myDashboard(@CurrentUser() user: { id: string; role: UserRole }) {
    return this.analyticsService.getMyDashboard(user.id, user.role);
  }
}
