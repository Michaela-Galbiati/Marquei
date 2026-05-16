import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  async send(data: { userId: string; type: string; message: string }) {
    return this.prisma.notificationLog.create({
      data,
    });
  }
}
