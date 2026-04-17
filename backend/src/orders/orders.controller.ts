import { Body, Controller, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateOrderDto } from './dtos/create-order.dto';
import { OrderFilterDto } from './dtos/order-filter.dto';
import { UpdateOrderStatusDto } from './dtos/update-order-status.dto';
import { OrdersService } from './orders.service';

@ApiTags('orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @Roles(UserRole.STORE)
  create(@CurrentUser() user: { id: string; role: UserRole }, @Body() dto: CreateOrderDto) {
    return this.ordersService.create(user, dto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.SUPPLIER, UserRole.STORE)
  findAll(@CurrentUser() user: { id: string; role: UserRole }, @Query() filter: OrderFilterDto) {
    return this.ordersService.findAll(user, filter);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.SUPPLIER, UserRole.STORE)
  findOne(@Param('id') id: string, @CurrentUser() user: { id: string; role: UserRole }) {
    return this.ordersService.findOne(id, user);
  }

  @Put(':id/status')
  @Roles(UserRole.ADMIN, UserRole.SUPPLIER, UserRole.STORE)
  updateStatus(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; role: UserRole },
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateStatus(id, user, dto);
  }
}
