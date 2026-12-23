import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';

import { AppointmentStatus, Prisma, Role } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { NotificationsService } from '../notifications/notifications.service';
import { RemindersService } from '../reminders/reminders.service';
@Injectable()
export class AppointmentsService {
  private readonly logger = new Logger(AppointmentsService.name);
  constructor(
    private prisma: PrismaService,
    private eventEmitter: EventEmitter2,
    private notifications: NotificationsService,
    private remindersService: RemindersService,
  ) {}

  // =====================================================
  // CREATE APPOINTMENT
  // =====================================================
  async create(data: {
    customerId: string;
    professionalId: string;
    serviceId: string;
    startAt: Date;
  }) {
    const appointment = await this.prisma.$transaction(
      async (tx) => {
        // =========================================
        // SERVICE
        // =========================================
        const service = await tx.service.findUnique({
          where: {
            id: data.serviceId,
          },
        });

        if (!service) {
          throw new NotFoundException('Service not found');
        }

        // =========================================
        // PROFESSIONAL CAN EXECUTE SERVICE
        // =========================================
        const professionalService = await tx.professionalService.findFirst({
          where: {
            professionalId: data.professionalId,
            serviceId: data.serviceId,
          },
        });

        if (!professionalService) {
          throw new BadRequestException(
            'Professional cannot execute this service',
          );
        }

        // =========================================
        // DATE NORMALIZATION
        // =========================================
        const startAt = new Date(data.startAt);

        startAt.setUTCSeconds(0, 0);
        if (startAt <= new Date()) throw new BadRequestException("Appointment must be in the future");

        const endAt = new Date(startAt);

        endAt.setUTCMinutes(endAt.getUTCMinutes() + service.duration);

        // =========================================
        // WORKING HOURS
        // =========================================
        const dayOfWeek = startAt.getUTCDay();

        const workingHour = await tx.workingHour.findFirst({
          where: {
            professionalId: data.professionalId,
            weekDay: dayOfWeek,
          },
        });

        if (!workingHour) {
          throw new BadRequestException('Professional does not work this day');
        }

        const [startH, startM] = workingHour.startTime.split(':').map(Number);

        const [endH, endM] = workingHour.endTime.split(':').map(Number);

        const startMinutes =
          startAt.getUTCHours() * 60 + startAt.getUTCMinutes();

        const endMinutes = endAt.getUTCHours() * 60 + endAt.getUTCMinutes();

        const workStartMinutes = startH * 60 + startM;

        const workEndMinutes = endH * 60 + endM;

        if (startMinutes < workStartMinutes || endMinutes > workEndMinutes) {
          throw new BadRequestException('Appointment outside working hours');
        }

        // =========================================
        // CONFLICT CHECK
        // =========================================
        const conflict = await tx.appointment.findFirst({
          where: {
            professionalId: data.professionalId,
            status: AppointmentStatus.SCHEDULED,

            startAt: {
              lt: endAt,
            },

            endAt: {
              gt: startAt,
            },
          },
        });

        if (conflict) {
          throw new BadRequestException('Time slot already taken');
        }

        // =========================================
        // CREATE
        // =========================================
        const appointment = await tx.appointment.create({
          data: {
            customerId: data.customerId,
            professionalId: data.professionalId,
            serviceId: data.serviceId,
            startAt,
            endAt,
            status: AppointmentStatus.SCHEDULED,
          },
        });

        return appointment;
      },

      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );
    this.eventEmitter.emit('appointment.created', appointment);
    void this.remindersService.scheduleReminder(appointment).catch(() =>
      this.logger.warn('Could not enqueue appointment reminder'),
    );
    return appointment;
  }

  // =====================================================
  // FIND ALL BY ROLE
  // =====================================================
  // =====================================================
  // FIND ALL WITH FILTERS
  // =====================================================
  async findAll(
    userId: string,
    role: Role,
    filters: {
      customerId?: string;
      professionalId?: string;
      serviceId?: string;
      status?: AppointmentStatus;
      startDate?: string;
      endDate?: string;
    },
  ) {
    const where: Prisma.AppointmentWhereInput = {};
    const scope: Prisma.AppointmentWhereInput = {};

    // =========================================
    // ROLE FILTER
    // =========================================
    if (role === Role.CUSTOMER) {
      scope.customerId = userId;
    }

    if (role === Role.PROFESSIONAL) {
      const professional = await this.prisma.professional.findFirst({
        where: {
          userId,
        },
      });

      if (!professional) return [];
      scope.professionalId = professional.id;
    }

    // =========================================
    // CUSTOM FILTERS
    // =========================================
    if (filters.customerId) {
      where.customerId = filters.customerId;
    }

    if (filters.professionalId) {
      where.professionalId = filters.professionalId;
    }

    if (filters.serviceId) {
      where.serviceId = filters.serviceId;
    }

    if (filters.status) {
      where.status = filters.status;
    }

    // =========================================
    // DATE RANGE
    // =========================================
    if (filters.startDate || filters.endDate) {
      where.startAt = {
        ...(filters.startDate ? { gte: new Date(filters.startDate) } : {}),
        ...(filters.endDate ? { lte: new Date(filters.endDate) } : {}),
      };
    }

    // =========================================
    // QUERY
    // =========================================
    return this.prisma.appointment.findMany({
      where: { AND: [scope, where] },

      include: {
        customer: { select: { id: true, name: true } },

        professional: {
          include: {
            user: { select: { id: true, name: true } },
          },
        },

        service: true,
      },

      orderBy: {
        startAt: 'asc',
      },
    });
  }
  // =====================================================
  // UPDATE STATUS
  // =====================================================
  async updateStatus(id: string, status: AppointmentStatus, userId: string, role: Role) {
    const allowed: AppointmentStatus[] = [
      AppointmentStatus.COMPLETED,
      AppointmentStatus.NO_SHOW,
      AppointmentStatus.CANCELLED,
    ];

    if (!allowed.includes(status)) {
      throw new BadRequestException('Invalid appointment status');
    }

    if (role !== Role.MANAGER && role !== Role.PROFESSIONAL) {
      throw new NotFoundException('Appointment not found');
    }
    const appointment = await this.prisma.appointment.findFirst({
      where: {
        id,
        ...(role === Role.PROFESSIONAL ? { professional: { userId } } : {}),
      },
    });

    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    const updatedAppointment = await this.prisma.appointment.update({
      where: {
        id,
      },

      data: {
        status,
      },
    });

    if (status === AppointmentStatus.COMPLETED) {
      this.eventEmitter.emit('appointment.completed', updatedAppointment);
    }

    if (status === AppointmentStatus.CANCELLED) {
      this.eventEmitter.emit('appointment.cancelled', updatedAppointment);
    }

    return updatedAppointment;
  }

  // =====================================================
  // CANCEL
  // =====================================================
  async cancel(id: string, userId: string) {
    const appointment = await this.prisma.appointment.findUnique({
      where: {
        id,
      },
    });

    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    const limitDate = new Date();

    limitDate.setHours(limitDate.getHours() + 2);

    if (appointment.startAt <= limitDate) {
      throw new BadRequestException('Cancellation time expired');
    }

    if (appointment.customerId !== userId) {
      throw new BadRequestException('You cannot cancel this appointment');
    }

    const updatedAppointment = await this.prisma.appointment.update({
      where: {
        id,
      },

      data: {
        status: AppointmentStatus.CANCELLED,
      },
    });

    this.eventEmitter.emit('appointment.cancelled', updatedAppointment);

    return updatedAppointment;
  }

  // =====================================================
  // AVAILABILITY
  // =====================================================
  async getAvailability(
    professionalId: string,
    serviceId: string,
    date: string,
  ) {
    const service = await this.prisma.service.findUnique({
      where: {
        id: serviceId,
      },
    });

    if (!service) {
      throw new NotFoundException('Service not found');
    }

    const targetDate = new Date(date);

    const dayOfWeek = targetDate.getUTCDay();

    const workingHour = await this.prisma.workingHour.findFirst({
      where: {
        professionalId,
        weekDay: dayOfWeek,
      },
    });

    if (!workingHour) {
      return [];
    }

    const appointments = await this.prisma.appointment.findMany({
      where: {
        professionalId,
        status: AppointmentStatus.SCHEDULED,

        startAt: {
          gte: new Date(`${date}T00:00:00.000Z`),
        },

        endAt: {
          lte: new Date(`${date}T23:59:59.999Z`),
        },
      },
    });

    const slots: string[] = [];

    const [startH, startM] = workingHour.startTime.split(':').map(Number);

    const [endH, endM] = workingHour.endTime.split(':').map(Number);

    const startMinutes = startH * 60 + startM;

    const endMinutes = endH * 60 + endM;

    for (
      let current = startMinutes;
      current + service.duration <= endMinutes;
      current += service.duration
    ) {
      const hour = Math.floor(current / 60);
      const minute = current % 60;

      const slotStart = new Date(
        `${date}T${String(hour).padStart(2, '0')}:${String(minute).padStart(
          2,
          '0',
        )}:00.000Z`,
      );

      const slotEnd = new Date(slotStart);

      slotEnd.setUTCMinutes(slotEnd.getUTCMinutes() + service.duration);

      const conflict = appointments.find(
        (appointment) =>
          appointment.startAt < slotEnd && appointment.endAt > slotStart,
      );

      if (!conflict && slotStart > new Date()) {
        slots.push(
          `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
        );
      }
    }

    return slots;
  }
  // =====================================================
  // RESCHEDULE
  // =====================================================
  async reschedule(id: string, userId: string, startAt: Date) {
    const appointment = await this.prisma.appointment.findUnique({
      where: {
        id,
      },

      include: {
        service: true,
      },
    });

    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    // =========================================
    // OWNER VALIDATION
    // =========================================
    if (appointment.customerId !== userId) {
      throw new BadRequestException('You cannot reschedule this appointment');
    }

    // =========================================
    // MINIMUM ADVANCE TIME
    // =========================================
    const limitDate = new Date();

    limitDate.setHours(limitDate.getHours() + 2);

    if (appointment.startAt <= limitDate) {
      throw new BadRequestException('Reschedule time expired');
    }

    // =========================================
    // NORMALIZATION
    // =========================================
    startAt.setUTCSeconds(0, 0);
    if (startAt <= new Date()) throw new BadRequestException("Appointment must be in the future");

    const endAt = new Date(startAt);

    endAt.setUTCMinutes(endAt.getUTCMinutes() + appointment.service.duration);

    // =========================================
    // WORKING HOURS
    // =========================================
    const dayOfWeek = startAt.getUTCDay();

    const workingHour = await this.prisma.workingHour.findFirst({
      where: {
        professionalId: appointment.professionalId,

        weekDay: dayOfWeek,
      },
    });

    if (!workingHour) {
      throw new BadRequestException('Professional does not work this day');
    }

    const [startH, startM] = workingHour.startTime.split(':').map(Number);

    const [endH, endM] = workingHour.endTime.split(':').map(Number);

    const startMinutes = startAt.getUTCHours() * 60 + startAt.getUTCMinutes();

    const endMinutes = endAt.getUTCHours() * 60 + endAt.getUTCMinutes();

    const workStartMinutes = startH * 60 + startM;

    const workEndMinutes = endH * 60 + endM;

    if (startMinutes < workStartMinutes || endMinutes > workEndMinutes) {
      throw new BadRequestException('Appointment outside working hours');
    }

    // =========================================
    // CONFLICT CHECK
    // =========================================
    const conflict = await this.prisma.appointment.findFirst({
      where: {
        id: {
          not: id,
        },

        professionalId: appointment.professionalId,

        status: AppointmentStatus.SCHEDULED,

        startAt: {
          lt: endAt,
        },

        endAt: {
          gt: startAt,
        },
      },
    });

    if (conflict) {
      throw new BadRequestException('Time slot already taken');
    }

    // =========================================
    // UPDATE
    // =========================================
    const updatedAppointment = await this.prisma.appointment.update({
      where: {
        id,
      },

      data: {
        startAt,
        endAt,
      },

      include: {
        customer: { select: { id: true, name: true } },

        professional: {
          include: {
            user: { select: { id: true, name: true } },
          },
        },

        service: true,
      },
    });

    this.eventEmitter.emit('appointment.rescheduled', updatedAppointment);

    return updatedAppointment;
  }
}
