import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('123456', 10);

  // =========================
  // CLEAN DB
  // =========================
  await prisma.appointment.deleteMany();
  await prisma.professionalService.deleteMany();
  await prisma.workingHour.deleteMany();
  await prisma.service.deleteMany();
  await prisma.professional.deleteMany();
  await prisma.user.deleteMany();

  // =========================
  // USERS
  // =========================
  const customer = await prisma.user.create({
    data: {
      name: 'Customer',
      email: 'customer@marquei.com',
      password,
      role: Role.CUSTOMER,
    },
  });

  const professionalUser = await prisma.user.create({
    data: {
      name: 'Professional',
      email: 'pro@marquei.com',
      password,
      role: Role.PROFESSIONAL,
    },
  });

  const professional = await prisma.professional.create({
    data: {
      userId: professionalUser.id,
    },
  });

  // =========================
  // SERVICE
  // =========================
  const service = await prisma.service.create({
    data: {
      name: 'Haircut',
      description: 'Basic haircut',
      duration: 60,
      price: 80,
    },
  });

  await prisma.professionalService.create({
    data: {
      professionalId: professional.id,
      serviceId: service.id,
    },
  });

  // =========================
  // WORKING HOURS (FIXO SEG-SEX)
  // =========================
    await prisma.workingHour.createMany({
    data: [
        {
        professionalId: professional.id,
        weekDay: 1,
        startTime: '09:00',
        endTime: '18:00',
        },
        {
        professionalId: professional.id,
        weekDay: 2,
        startTime: '09:00',
        endTime: '18:00',
        },
        {
        professionalId: professional.id,
        weekDay: 3,
        startTime: '09:00',
        endTime: '18:00',
        },
        {
        professionalId: professional.id,
        weekDay: 4,
        startTime: '09:00',
        endTime: '18:00',
        },
        {
        professionalId: professional.id,
        weekDay: 5,
        startTime: '09:00',
        endTime: '18:00',
        },
    ],
    });
  // =========================
  // APPOINTMENT BASE (QUINTA 14:00)
  // =========================
  const start = new Date('2026-05-21T14:00:00.000Z'); // quinta fixa
  const end = new Date(start);
  end.setHours(end.getHours() + 1);

  await prisma.appointment.create({
    data: {
      customerId: customer.id,
      professionalId: professional.id,
      serviceId: service.id,
      startAt: start,
      endAt: end,
      status: 'SCHEDULED',
    },
  });

  console.log('Seed OK - pronto para avaliação');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());