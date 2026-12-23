import { AppController } from './app.controller';
import { AppService } from './app.service';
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
  controllers: [AppController],
  providers: [AppService],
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
    BullModule.forRootAsync({
      useFactory: () => {
        const redis = new URL(process.env.REDIS_URL || 'redis://localhost:6379');
        return {
          connection: {
            host: redis.hostname,
            port: Number(redis.port || 6379),
            username: redis.username ? decodeURIComponent(redis.username) : undefined,
            password: redis.password ? decodeURIComponent(redis.password) : undefined,
            db: Number(redis.pathname.slice(1) || 0),
            ...(redis.protocol === 'rediss:' ? { tls: {} } : {}),
          },
        };
      },
    }),
    ProfessionalServicesModule,
  ],
})
export class AppModule {}
