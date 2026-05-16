import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProfessionalServicesService {
  constructor(private prisma: PrismaService) {}

  async create(professionalId: string, serviceId: string) {
    return this.prisma.professionalService.create({
      data: {
        professionalId,
        serviceId,
      },
    });
  }

  async findAll() {
    return this.prisma.professionalService.findMany({
      include: {
        service: true,
      },
    });
  }

  async remove(professionalId: string, serviceId: string) {
    return this.prisma.professionalService.delete({
      where: {
        professionalId_serviceId: {
          professionalId,
          serviceId,
        },
      },
    });
  }
}
