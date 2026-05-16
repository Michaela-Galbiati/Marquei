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
      const { userId, message } = job.data;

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
