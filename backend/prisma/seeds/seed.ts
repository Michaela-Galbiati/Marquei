import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const localPassword = '123456';
  const hostedPasswords = [process.env.DEMO_MANAGER_PASSWORD, process.env.DEMO_PROFESSIONAL_PASSWORD, process.env.DEMO_CUSTOMER_PASSWORD];
  if ((process.env.NODE_ENV === 'production' || process.env.PUBLIC_DEMO_MODE === 'true') &&
      (hostedPasswords.some((value) => !value || value.length < 12 || value === localPassword) ||
       new Set(hostedPasswords).size !== hostedPasswords.length)) {
    throw new Error('Provide separate synthetic demo account passwords (at least 12 characters each) in production.');
  }
  const managerPassword = await bcrypt.hash(process.env.DEMO_MANAGER_PASSWORD || localPassword, 10);
  const professionalPassword = await bcrypt.hash(process.env.DEMO_PROFESSIONAL_PASSWORD || localPassword, 10);
  const customerPassword = await bcrypt.hash(process.env.DEMO_CUSTOMER_PASSWORD || localPassword, 10);

  // =========================
  // CLEAN DB
  // =========================
  if (await prisma.user.count()) {
    throw new Error('Seed requires an empty demo database. No data was changed.');
  }
  await prisma.user.create({
    data: { name: 'Gestora Demo', email: 'manager@marquei.com', password: managerPassword, role: Role.MANAGER },
  });

  // =========================
  // USERS
  // =========================
  const customer = await prisma.user.create({
    data: {
      name: 'Customer',
      email: 'customer@marquei.com',
      password: customerPassword,
      role: Role.CUSTOMER,
    },
  });

  const professionalUser = await prisma.user.create({
    data: {
      name: 'Professional',
      email: 'pro@marquei.com',
      password: professionalPassword,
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
  const start = new Date();
  start.setUTCDate(start.getUTCDate() + 7);
  while (start.getUTCDay() === 0 || start.getUTCDay() === 6) start.setUTCDate(start.getUTCDate() + 1);
  start.setUTCHours(14, 0, 0, 0);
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
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());