import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class RemindersService {
  constructor(
    @InjectQueue('reminders')
    private remindersQueue: Queue,
  ) {}

  async scheduleReminder(appointment: any) {
    const now = new Date();
    const appointmentTime = new Date(appointment.startAt);

    const delay =
      appointmentTime.getTime() - now.getTime() - 24 * 60 * 60 * 1000;

    if (delay <= 0) return;

    await this.remindersQueue.add(
      'send-reminder',
      {
        appointmentId: appointment.id,
        target: "customer",
        startAt: appointmentTime.toISOString(),
        message: `Lembrete: consulta amanhã às ${appointment.startAt}`,
      },
      {
        delay,
      },
    );

    await this.remindersQueue.add(
      'send-reminder',
      {
        appointmentId: appointment.id,
        target: "professional",
        startAt: appointmentTime.toISOString(),
        message: `Lembrete: consulta amanhã às ${appointment.startAt}`,
      },
      {
        delay,
      },
    );
  }
}
