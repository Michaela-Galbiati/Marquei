import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { NotificationsService } from './notifications.service';

@Injectable()
export class NotificationsListener {
  constructor(private notifications: NotificationsService) {}

  @OnEvent('appointment.created')
  async handleCreated(payload: any) {
    await this.notifications.send({
      userId: payload.customerId,
      type: 'APPOINTMENT_CREATED',
      message: 'Appointment created successfully',
    });

    await this.notifications.send({
      userId: payload.professionalId,
      type: 'APPOINTMENT_CREATED',
      message: 'New appointment scheduled',
    });
  }

  @OnEvent('appointment.cancelled')
  async handleCancelled(payload: any) {
    await this.notifications.send({
      userId: payload.customerId,
      type: 'APPOINTMENT_CANCELLED',
      message: 'Appointment cancelled',
    });
  }

  @OnEvent('appointment.rescheduled')
  async handleRescheduled(payload: any) {
    await this.notifications.send({
      userId: payload.customerId,
      type: 'APPOINTMENT_RESCHEDULED',
      message: 'Appointment rescheduled',
    });
  }

  @OnEvent('appointment.completed')
  async handleCompleted(payload: any) {
    await this.notifications.send({
      userId: payload.customerId,
      type: 'APPOINTMENT_COMPLETED',
      message: 'Appointment completed',
    });
  }
}
