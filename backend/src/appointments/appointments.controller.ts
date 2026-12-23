import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';

import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentStatusDto } from './dto/update-appointment-status.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RescheduleAppointmentDto } from './dto/reschedule-appointment.dto';
import { FilterAppointmentsDto } from './dto/filter-appointments.dto';

@UseGuards(JwtAuthGuard)
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  // =====================================================
  // CREATE (PROTEGIDO)
  // =====================================================
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() body: CreateAppointmentDto, @Req() req) {
    if (!req.user) {
      throw new BadRequestException('User not authenticated');
    }

    const startAt = new Date(body.startAt);

    if (isNaN(startAt.getTime())) {
      throw new BadRequestException('Invalid startAt date');
    }

    return this.appointmentsService.create({
      ...body,
      customerId: req.user.sub,
      startAt,
    });
  }

  // =====================================================
  // FIND ALL (PROTEGIDO)
  // =====================================================
  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Req() req, @Query() filters: FilterAppointmentsDto) {
    if (!req.user) {
      throw new BadRequestException('User not authenticated');
    }

    return this.appointmentsService.findAll(
      req.user.sub,
      req.user.role,
      filters,
    );
  }

  // =====================================================
  // UPDATE STATUS (PROTEGIDO)
  // =====================================================
  @UseGuards(JwtAuthGuard)
  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() body: UpdateAppointmentStatusDto,
    @Req() req,
  ) {
    if (!req.user) {
      throw new BadRequestException('User not authenticated');
    }

    return this.appointmentsService.updateStatus(id, body.status, req.user.sub, req.user.role);
  }

  // =====================================================
  // CANCEL (PROTEGIDO)
  // =====================================================
  @UseGuards(JwtAuthGuard)
  @Patch(':id/cancel')
  cancel(@Param('id') id: string, @Req() req) {
    if (!req.user) {
      throw new BadRequestException('User not authenticated');
    }

    return this.appointmentsService.cancel(id, req.user.sub);
  }

  // =====================================================
  // RESCHEDULE (PROTEGIDO)
  // =====================================================
  @UseGuards(JwtAuthGuard)
  @Patch(':id/reschedule')
  reschedule(
    @Param('id') id: string,
    @Body() body: RescheduleAppointmentDto,
    @Req() req,
  ) {
    if (!req.user) {
      throw new BadRequestException('User not authenticated');
    }

    const startAt = new Date(body.startAt);

    if (isNaN(startAt.getTime())) {
      throw new BadRequestException('Invalid date');
    }

    return this.appointmentsService.reschedule(id, req.user.sub, startAt);
  }

  // =====================================================
  // AVAILABILITY (PROTEGIDO)
  // =====================================================
  @Get('availability')
  getAvailability(
    @Query('professionalId') professionalId: string,
    @Query('serviceId') serviceId: string,
    @Query('date') date: string,
  ) {
    if (!professionalId || !serviceId || !date) {
      throw new BadRequestException('Missing params');
    }

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) {
      throw new BadRequestException('Invalid date');
    }

    return this.appointmentsService.getAvailability(
      professionalId,
      serviceId,
      date,
    );
  }
}
