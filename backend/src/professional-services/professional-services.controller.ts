import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';

import { ProfessionalServicesService } from './professional-services.service';

import { CreateProfessionalServiceDto } from './dto/create-professional-service.dto';

@Controller('professional-services')
export class ProfessionalServicesController {
  constructor(
    private readonly professionalServicesService: ProfessionalServicesService,
  ) {}

  @Post()
  create(
    @Body()
    body: CreateProfessionalServiceDto,
  ) {
    return this.professionalServicesService.create(
      body.professionalId,
      body.serviceId,
    );
  }

  @Get()
  findAll() {
    return this.professionalServicesService.findAll();
  }

  @Delete(':professionalId/:serviceId')
  remove(
    @Param('professionalId')
    professionalId: string,

    @Param('serviceId')
    serviceId: string,
  ) {
    return this.professionalServicesService.remove(professionalId, serviceId);
  }
}
