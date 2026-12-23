import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { Role } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';

import { CreateProfessionalDto } from './dto/create-professional.dto';
import { UpdateProfessionalDto } from './dto/update-professional.dto';

@Injectable()
export class ProfessionalsService {
  constructor(private prisma: PrismaService) {}

  // =====================================================
  // CREATE PROFESSIONAL
  // =====================================================
  async create(data: CreateProfessionalDto) {
    // =========================================
    // USER VALIDATION
    // =========================================
    const user = await this.prisma.user.findUnique({
      where: {
        id: data.userId,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // =========================================
    // ROLE VALIDATION
    // =========================================
    if (user.role !== Role.PROFESSIONAL) {
      throw new BadRequestException('User must have PROFESSIONAL role');
    }

    // =========================================
    // DUPLICATE PROFESSIONAL VALIDATION
    // =========================================
    const existingProfessional = await this.prisma.professional.findFirst({
      where: {
        userId: data.userId,
      },
    });

    if (existingProfessional) {
      throw new BadRequestException('This user is already a professional');
    }

    // =========================================
    // SERVICES VALIDATION
    // =========================================
    const services = await this.prisma.service.findMany({
      where: {
        id: {
          in: data.serviceIds,
        },
      },
    });

    if (services.length !== data.serviceIds.length) {
      throw new BadRequestException('One or more services are invalid');
    }

    // =========================================
    // CREATE
    // =========================================
    return this.prisma.professional.create({
      data: {
        userId: data.userId,

        services: {
          create: data.serviceIds.map((serviceId) => ({
            serviceId,
          })),
        },
      },

      include: {
        user: { select: { id: true, name: true, email: true } },

        services: {
          include: {
            service: true,
          },
        },

        workingHours: true,
      },
    });
  }

  // =====================================================
  // FIND ALL
  // =====================================================
  async findAll() {
    return this.prisma.professional.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },

        services: {
          include: {
            service: true,
          },
        },

        workingHours: true,
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // =====================================================
  // FIND ONE
  // =====================================================
  async findOne(id: string) {
    const professional = await this.prisma.professional.findUnique({
      where: {
        id,
      },

      include: {
        user: { select: { id: true, name: true, email: true } },

        services: {
          include: {
            service: true,
          },
        },

        workingHours: true,
      },
    });

    if (!professional) {
      throw new NotFoundException('Professional not found');
    }

    return professional;
  }

  // =====================================================
  // UPDATE PROFESSIONAL
  // =====================================================
  async update(id: string, data: UpdateProfessionalDto) {
    await this.findOne(id);

    // =========================================
    // USER VALIDATION
    // =========================================
    if (data.userId) {
      const user = await this.prisma.user.findUnique({
        where: {
          id: data.userId,
        },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      if (user.role !== Role.PROFESSIONAL) {
        throw new BadRequestException('User must have PROFESSIONAL role');
      }
    }

    // =========================================
    // UPDATE
    // =========================================
    return this.prisma.professional.update({
      where: {
        id,
      },

      data: {
        userId: data.userId,
      },

      include: {
        user: { select: { id: true, name: true, email: true } },

        services: {
          include: {
            service: true,
          },
        },

        workingHours: true,
      },
    });
  }

  // =====================================================
  // REMOVE PROFESSIONAL
  // =====================================================
  async remove(id: string) {
    await this.findOne(id);

    // =========================================
    // DELETE RELATIONS FIRST
    // =========================================
    await this.prisma.professionalService.deleteMany({
      where: {
        professionalId: id,
      },
    });

    await this.prisma.workingHour.deleteMany({
      where: {
        professionalId: id,
      },
    });

    // =========================================
    // DELETE PROFESSIONAL
    // =========================================
    return this.prisma.professional.delete({
      where: {
        id,
      },
    });
  }
  async addService(professionalId: string, serviceId: string) {
    return this.prisma.professionalService.create({
      data: {
        professionalId,
        serviceId,
      },
    });
  }
  async findByService(serviceId: string) {
    return this.prisma.professional.findMany({
      where: {
        services: {
          some: {
            service: {
              id: serviceId,
            },
          },
        },
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        services: {
          include: {
            service: true,
          },
        },
      },
    });
  }
  async findByUser(userId: string) {
    const professional = await this.prisma.professional.findFirst({
      where: { userId },
    });

    if (!professional) {
      throw new NotFoundException('Professional not found');
    }

    return professional;
  }
}
