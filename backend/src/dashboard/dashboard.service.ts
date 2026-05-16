import { Injectable } from '@nestjs/common';

import { AppointmentStatus } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  // =====================================================
  // MANAGER DASHBOARD
  // =====================================================
  async managerDashboard() {
    // =========================================
    // TOTALS
    // =========================================
    const totalAppointments = await this.prisma.appointment.count();

    const completedAppointments = await this.prisma.appointment.count({
      where: {
        status: AppointmentStatus.COMPLETED,
      },
    });

    const noShowAppointments = await this.prisma.appointment.count({
      where: {
        status: AppointmentStatus.NO_SHOW,
      },
    });

    // =========================================
    // INDICATORS
    // =========================================
    const occupancyRate =
      totalAppointments === 0
        ? 0
        : Number(
            ((completedAppointments / totalAppointments) * 100).toFixed(2),
          );

    const noShowRate =
      totalAppointments === 0
        ? 0
        : Number(((noShowAppointments / totalAppointments) * 100).toFixed(2));

    // =========================================
    // ESTIMATED REVENUE
    // =========================================
    const completedServices = await this.prisma.appointment.findMany({
      where: {
        status: AppointmentStatus.COMPLETED,
      },

      include: {
        service: true,
      },
    });

    const estimatedRevenue = completedServices.reduce(
      (total, appointment) => total + appointment.service.price,
      0,
    );

    // =========================================
    // MOST REQUESTED SERVICES
    // =========================================
    const groupedServices = await this.prisma.appointment.groupBy({
      by: ['serviceId'],

      _count: {
        serviceId: true,
      },

      orderBy: {
        _count: {
          serviceId: 'desc',
        },
      },
    });

    const mostRequestedServices = await Promise.all(
      groupedServices.map(async (item) => {
        const service = await this.prisma.service.findUnique({
          where: {
            id: item.serviceId,
          },
        });

        return {
          serviceId: item.serviceId,
          name: service?.name,
          count: item._count.serviceId,
        };
      }),
    );

    // =========================================
    // OCCUPANCY BY PROFESSIONAL
    // =========================================
    const professionals = await this.prisma.professional.findMany({
      include: {
        user: true,
        appointments: true,
      },
    });

    const occupationRate = professionals.map((professional) => {
      const total = professional.appointments.length;

      const completed = professional.appointments.filter(
        (appointment) => appointment.status === AppointmentStatus.COMPLETED,
      ).length;

      return {
        professionalId: professional.id,

        name: professional.user.name,

        totalAppointments: total,

        completedAppointments: completed,

        rate: total === 0 ? 0 : Number(((completed / total) * 100).toFixed(2)),
      };
    });

    // =========================================
    // TODAY APPOINTMENTS
    // =========================================
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const todayAppointments = await this.prisma.appointment.findMany({
      where: {
        startAt: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },

      include: {
        customer: true,

        professional: {
          include: {
            user: true,
          },
        },

        service: true,
      },

      orderBy: {
        startAt: 'asc',
      },
    });

    // =========================================
    // HISTORY
    // =========================================
    const history = await this.prisma.appointment.findMany({
      include: {
        customer: true,

        professional: {
          include: {
            user: true,
          },
        },

        service: true,
      },

      orderBy: {
        startAt: 'desc',
      },

      take: 30,
    });

    // =========================================
    // RESPONSE
    // =========================================
    return {
      totals: {
        totalAppointments,
        completedAppointments,
        noShowAppointments,
      },

      indicators: {
        occupancyRate,
        noShowRate,
        estimatedRevenue,
      },

      occupationRate,

      mostRequestedServices,

      todayAppointments: todayAppointments.map((appointment) => ({
        id: appointment.id,

        customer: appointment.customer.name,

        professional: appointment.professional.user.name,

        service: appointment.service.name,

        time: appointment.startAt.toLocaleTimeString('pt-BR', {
          hour: '2-digit',
          minute: '2-digit',
        }),

        status: appointment.status,
      })),

      history: history.map((appointment) => ({
        id: appointment.id,

        customer: appointment.customer.name,

        professional: appointment.professional.user.name,

        service: appointment.service.name,

        date: appointment.startAt.toLocaleDateString('pt-BR'),

        status: appointment.status,
      })),
    };
  }
}
