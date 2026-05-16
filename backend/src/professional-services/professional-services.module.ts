import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';

import { ProfessionalServicesController } from './professional-services.controller';

import { ProfessionalServicesService } from './professional-services.service';

@Module({
  imports: [PrismaModule],
  controllers: [ProfessionalServicesController],
  providers: [ProfessionalServicesService],
})
export class ProfessionalServicesModule {}
