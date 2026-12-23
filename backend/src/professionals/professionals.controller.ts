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
  Query,
} from '@nestjs/common';
import { ProfessionalsService } from './professionals.service';
import { CreateProfessionalDto } from './dto/create-professional.dto';
import { UpdateProfessionalDto } from './dto/update-professional.dto';

@UseGuards(JwtAuthGuard)
@Controller('professionals')
export class ProfessionalsController {
  constructor(private professionalsService: ProfessionalsService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MANAGER')
  @Post()
  create(
    @Body()
    body: CreateProfessionalDto,
  ) {
    return this.professionalsService.create(body);
  }

  @Get()
  findAll() {
    return this.professionalsService.findAll();
  }

  @Get(':id')
  findOne(
    @Param('id')
    id: string,
  ) {
    return this.professionalsService.findOne(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MANAGER')
  @Patch(':id')
  update(
    @Param('id')
    id: string,
    @Body()
    body: UpdateProfessionalDto,
  ) {
    return this.professionalsService.update(id, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MANAGER')
  @Delete(':id')
  remove(
    @Param('id')
    id: string,
  ) {
    return this.professionalsService.remove(id);
  }

  // ======================
  // ADD SERVICE
  // ======================

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MANAGER')
  @Post(':id/services')
  addService(
    @Param('id') professionalId: string,
    @Body('serviceId') serviceId: string,
  ) {
    return this.professionalsService.addService(professionalId, serviceId);
  }
  @Get('by-service')
  findByService(@Query('serviceId') serviceId: string) {
    return this.professionalsService.findByService(serviceId);
  }
  @Get('by-user/:userId')
  findByUser(@Param('userId') userId: string) {
    return this.professionalsService.findByUser(userId);
  }
}
