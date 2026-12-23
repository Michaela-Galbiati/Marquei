import { DynamicModule, Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { PrismaModule } from '../prisma/prisma.module';
import { RemindersService } from './reminders.service';
import { RemindersProcessor } from './reminders.processor';

@Module({})
export class RemindersModule {
  static register(): DynamicModule {
    if (process.env.REMINDERS_ENABLED === 'false') {
      return {
        module: RemindersModule,
        providers: [{
          provide: RemindersService,
          useValue: { scheduleReminder: async () => undefined },
        }],
        exports: [RemindersService],
      };
    }

    return {
      module: RemindersModule,
      imports: [PrismaModule, BullModule.registerQueue({ name: 'reminders' })],
      providers: [RemindersService, RemindersProcessor],
      exports: [RemindersService],
    };
  }
}
