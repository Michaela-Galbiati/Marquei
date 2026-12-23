import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';

import { WorkingHoursService } from './working-hours.service';

import { CreateWorkingHourDto } from './dto/create-working-hour.dto';

import { UpdateWorkingHourDto } from './dto/update-working-hour.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('MANAGER')
@Controller('working-hours')
export class WorkingHoursController {
  constructor(private workingHoursService: WorkingHoursService) {}

  @Post()
  create(
    @Body()
    body: CreateWorkingHourDto,
  ) {
    return this.workingHoursService.create(body);
  }

  @Get()
  findAll() {
    return this.workingHoursService.findAll();
  }

  @Get(':id')
  findOne(
    @Param('id')
    id: string,
  ) {
    return this.workingHoursService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id')
    id: string,

    @Body()
    body: UpdateWorkingHourDto,
  ) {
    return this.workingHoursService.update(id, body);
  }

  @Delete(':id')
  remove(
    @Param('id')
    id: string,
  ) {
    return this.workingHoursService.remove(id);
  }
}
