import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Processor('reminders')
@Injectable()
export class RemindersProcessor extends WorkerHost {
  constructor(private prisma: PrismaService) {
    super();
  }

  async process(job: Job<any, any, string>) {
    if (job.name === 'send-reminder') {
      const { appointmentId, target, startAt, message } = job.data;
      const appointment = await this.prisma.appointment.findUnique({
        where: { id: appointmentId },
        include: { professional: { select: { userId: true } } },
      });
      if (!appointment || appointment.status !== 'SCHEDULED' ||
          appointment.startAt.toISOString() !== startAt) return;
      const userId = target === 'customer' ? appointment.customerId : appointment.professional.userId;

      // aqui você decide como "notificar"
      await this.prisma.notificationLog.create({
        data: {
          userId,
          type: 'APPOINTMENT_REMINDER',
          message,
        },
      });

      console.log(`[REMINDER SENT] -> ${userId}`);
    }
  }
}
