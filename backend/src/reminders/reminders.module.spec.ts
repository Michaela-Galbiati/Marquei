import { Test } from '@nestjs/testing';
import { RemindersModule } from './reminders.module';
import { RemindersService } from './reminders.service';

describe('RemindersModule', () => {
  it('does not require Redis when reminders are explicitly disabled', async () => {
    const previous = process.env.REMINDERS_ENABLED;
    process.env.REMINDERS_ENABLED = 'false';
    try {
      const module = await Test.createTestingModule({ imports: [RemindersModule.register()] }).compile();
      await expect(module.get(RemindersService).scheduleReminder({ id: 'demo' })).resolves.toBeUndefined();
      await module.close();
    } finally {
      if (previous === undefined) delete process.env.REMINDERS_ENABLED;
      else process.env.REMINDERS_ENABLED = previous;
    }
  });
});
