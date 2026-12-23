import { PrismaService } from '../../prisma/prisma.service';
import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { NotificationsService } from '../notifications.service';
@Injectable()
export class AppointmentListeners {
  constructor(private notifications: NotificationsService, private prisma: PrismaService) {}

  private async professionalUserId(professionalId: string): Promise<string> {
    const professional = await this.prisma.professional.findUniqueOrThrow({ where: { id: professionalId }, select: { userId: true } });
    return professional.userId;
  }

  @OnEvent('appointment.created')
  async created(appointment: any) {
    await this.notifications.send({
      userId: appointment.customerId,
      type: 'APPOINTMENT_CREATED',
      message: 'Appointment created successfully',
    });

    await this.notifications.send({
      userId: await this.professionalUserId(appointment.professionalId),
      type: 'APPOINTMENT_CREATED',
      message: 'New appointment scheduled',
    });
  }

  @OnEvent('appointment.cancelled')
  async cancelled(appointment: any) {
    await this.notifications.send({
      userId: appointment.customerId,
      type: 'APPOINTMENT_CANCELLED',
      message: 'Appointment cancelled',
    });

    await this.notifications.send({
      userId: await this.professionalUserId(appointment.professionalId),
      type: 'APPOINTMENT_CANCELLED',
      message: 'Appointment cancelled',
    });
  }

  @OnEvent('appointment.rescheduled')
  async rescheduled(appointment: any) {
    await this.notifications.send({
      userId: appointment.customerId,
      type: 'APPOINTMENT_RESCHEDULED',
      message: 'Appointment rescheduled',
    });

    await this.notifications.send({
      userId: await this.professionalUserId(appointment.professionalId),
      type: 'APPOINTMENT_RESCHEDULED',
      message: 'Appointment rescheduled',
    });
  }

  @OnEvent('appointment.completed')
  async completed(appointment: any) {
    await this.notifications.send({
      userId: appointment.customerId,
      type: 'APPOINTMENT_COMPLETED',
      message: 'Appointment completed',
    });

    await this.notifications.send({
      userId: await this.professionalUserId(appointment.professionalId),
      type: 'APPOINTMENT_COMPLETED',
      message: 'Appointment completed',
    });
  }
}
