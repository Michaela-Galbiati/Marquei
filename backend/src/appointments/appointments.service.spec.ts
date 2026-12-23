import { AppointmentStatus, Role } from '@prisma/client';
import { AppointmentsService } from './appointments.service';
import { PrismaService } from '../prisma/prisma.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { NotificationsService } from '../notifications/notifications.service';
import { RemindersService } from '../reminders/reminders.service';

describe('AppointmentsService', () => {
  const prisma = {
    appointment: { findMany: jest.fn(), findFirst: jest.fn(), update: jest.fn() },
    professional: { findFirst: jest.fn() },
  };
  const event = { emit: jest.fn() };
  let service: AppointmentsService;

  beforeEach(() => {
    jest.resetAllMocks();
    prisma.appointment.findMany.mockResolvedValue([]);
    service = new AppointmentsService(
      prisma as unknown as PrismaService,
      event as unknown as EventEmitter2,
      {} as NotificationsService,
      {} as RemindersService,
    );
  });

  it('combines customer ownership and optional filters', async () => {
    await service.findAll('customer-a', Role.CUSTOMER, { customerId: 'customer-b' });
    expect(prisma.appointment.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { AND: [{ customerId: 'customer-a' }, { customerId: 'customer-b' }] },
    }));
  });

  it('combines the professional scope and optional filters', async () => {
    prisma.professional.findFirst.mockResolvedValue({ id: 'professional-a' });
    await service.findAll('user-a', Role.PROFESSIONAL, { professionalId: 'professional-b' });
    expect(prisma.appointment.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { AND: [{ professionalId: 'professional-a' }, { professionalId: 'professional-b' }] },
    }));
  });

  it('returns no appointments if the profile does not exist', async () => {
    prisma.professional.findFirst.mockResolvedValue(null);
    await expect(service.findAll('user-a', Role.PROFESSIONAL, {})).resolves.toEqual([]);
    expect(prisma.appointment.findMany).not.toHaveBeenCalled();
  });

  it('only changes professional-owned appointments', async () => {
    prisma.appointment.findFirst.mockResolvedValue(null);
    await expect(service.updateStatus('appointment-b', AppointmentStatus.COMPLETED, 'user-a', Role.PROFESSIONAL)).rejects.toThrow('Appointment not found');
    expect(prisma.appointment.findFirst).toHaveBeenCalledWith({
      where: { id: 'appointment-b', professional: { userId: 'user-a' } },
    });
    expect(prisma.appointment.update).not.toHaveBeenCalled();
  });

  it('allows a manager to complete an appointment', async () => {
    prisma.appointment.findFirst.mockResolvedValue({ id: 'appointment-a' });
    prisma.appointment.update.mockResolvedValue({ id: 'appointment-a', status: AppointmentStatus.COMPLETED });
    await expect(service.updateStatus('appointment-a', AppointmentStatus.COMPLETED, 'manager', Role.MANAGER)).resolves.toEqual({ id: 'appointment-a', status: AppointmentStatus.COMPLETED });
    expect(event.emit).toHaveBeenCalledWith('appointment.completed', expect.objectContaining({ id: 'appointment-a' }));
  });
});
