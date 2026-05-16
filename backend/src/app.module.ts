import { Module } from '@nestjs/common';

import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ServicesModule } from './services/services.module';
import { ProfessionalsModule } from './professionals/professionals.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { WorkingHoursModule } from './working-hours/working-hours.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { NotificationsModule } from './notifications/notifications.module';
import { ImportsModule } from './imports/imports.module';
import { RemindersModule } from './reminders/reminders.module';
import { BullModule } from '@nestjs/bullmq';
import { ProfessionalServicesModule } from './professional-services/professional-services.module';
@Module({
  imports: [
    PrismaModule,
    AuthModule,
    UsersModule,
    ServicesModule,
    ProfessionalsModule,
    AppointmentsModule,
    DashboardModule,
    WorkingHoursModule,
    EventEmitterModule.forRoot(),
    NotificationsModule,
    ImportsModule,
    RemindersModule,
    BullModule.forRoot({ connection: { host: 'localhost', port: 6379 } }),
    ProfessionalServicesModule,
  ],
})
export class AppModule {}
