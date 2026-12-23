import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { AppointmentsService } from './appointments.service';
import { EventEmitterModule } from '@nestjs/event-emitter';

import { NotificationsModule } from '../notifications/notifications.module';
import { RemindersModule } from '../reminders/reminders.module';
import { AppointmentsController } from './appointments.controller';

@Module({
  imports: [
    PrismaModule,
    EventEmitterModule,
    NotificationsModule,
    RemindersModule.register(),
  ],
  controllers: [AppointmentsController],
  providers: [AppointmentsService],
})
export class AppointmentsModule {}
