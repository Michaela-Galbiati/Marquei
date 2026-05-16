import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

import { CreateWorkingHourDto } from './dto/create-working-hour.dto';
import { UpdateWorkingHourDto } from './dto/update-working-hour.dto';

@Injectable()
export class WorkingHoursService {
  constructor(private prisma: PrismaService) {}

  // =====================================================
  // CREATE WORKING HOUR
  // =====================================================
  async create(data: CreateWorkingHourDto) {
    // =========================================
    // PROFESSIONAL VALIDATION
    // =========================================
    const professional = await this.prisma.professional.findUnique({
      where: {
        id: data.professionalId,
      },
    });

    if (!professional) {
      throw new NotFoundException('Professional not found');
    }

    // =========================================
    // TIME VALIDATION
    // =========================================
    const [startH, startM] = data.startTime.split(':').map(Number);

    const [endH, endM] = data.endTime.split(':').map(Number);

    const startMinutes = startH * 60 + startM;

    const endMinutes = endH * 60 + endM;

    if (startMinutes >= endMinutes) {
      throw new BadRequestException('Invalid working hours');
    }

    // =========================================
    // OVERLAP VALIDATION
    // =========================================
    const overlap = await this.prisma.workingHour.findFirst({
      where: {
        professionalId: data.professionalId,
        weekDay: data.weekDay,

        startTime: {
          lt: data.endTime,
        },

        endTime: {
          gt: data.startTime,
        },
      },
    });

    if (overlap) {
      throw new BadRequestException('Working hour overlap detected');
    }

    // =========================================
    // CREATE
    // =========================================
    return this.prisma.workingHour.create({
      data,

      include: {
        professional: {
          include: {
            user: true,
          },
        },
      },
    });
  }

  // =====================================================
  // FIND ALL
  // =====================================================
  async findAll() {
    return this.prisma.workingHour.findMany({
      include: {
        professional: {
          include: {
            user: true,
          },
        },
      },

      orderBy: [
        {
          weekDay: 'asc',
        },
        {
          startTime: 'asc',
        },
      ],
    });
  }

  // =====================================================
  // FIND ONE
  // =====================================================
  async findOne(id: string) {
    const workingHour = await this.prisma.workingHour.findUnique({
      where: {
        id,
      },

      include: {
        professional: {
          include: {
            user: true,
          },
        },
      },
    });

    if (!workingHour) {
      throw new NotFoundException('Working hour not found');
    }

    return workingHour;
  }

  // =====================================================
  // UPDATE
  // =====================================================
  async update(id: string, data: UpdateWorkingHourDto) {
    const existing = await this.findOne(id);

    // =========================================
    // TIME VALIDATION
    // =========================================
    const startTime = data.startTime || existing.startTime;

    const endTime = data.endTime || existing.endTime;

    const weekDay = data.weekDay ?? existing.weekDay;

    const [startH, startM] = startTime.split(':').map(Number);

    const [endH, endM] = endTime.split(':').map(Number);

    const startMinutes = startH * 60 + startM;

    const endMinutes = endH * 60 + endM;

    if (startMinutes >= endMinutes) {
      throw new BadRequestException('Invalid working hours');
    }

    // =========================================
    // OVERLAP VALIDATION
    // =========================================
    const overlap = await this.prisma.workingHour.findFirst({
      where: {
        professionalId: existing.professionalId,

        weekDay,

        id: {
          not: id,
        },

        startTime: {
          lt: endTime,
        },

        endTime: {
          gt: startTime,
        },
      },
    });

    if (overlap) {
      throw new BadRequestException('Working hour overlap detected');
    }

    // =========================================
    // UPDATE
    // =========================================
    return this.prisma.workingHour.update({
      where: {
        id,
      },

      data,

      include: {
        professional: {
          include: {
            user: true,
          },
        },
      },
    });
  }

  // =====================================================
  // REMOVE
  // =====================================================
  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.workingHour.delete({
      where: {
        id,
      },
    });
  }
}
