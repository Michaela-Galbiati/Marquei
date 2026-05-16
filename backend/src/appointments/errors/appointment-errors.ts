import { BadRequestException } from '@nestjs/common';

export class AppointmentErrors {
  static serviceNotFound() {
    throw new BadRequestException({
      code: 'SERVICE_NOT_FOUND',
      message: 'Service not found',
    });
  }

  static professionalNotWorkingThisDay() {
    throw new BadRequestException({
      code: 'PROFESSIONAL_NOT_WORKING_THIS_DAY',
      message: 'Professional not working this day',
    });
  }

  static outsideWorkingHours() {
    throw new BadRequestException({
      code: 'OUTSIDE_WORKING_HOURS',
      message: 'Outside working hours',
    });
  }

  static timeSlotTaken() {
    throw new BadRequestException({
      code: 'TIME_SLOT_CONFLICT',
      message: 'Time slot already booked',
    });
  }
  static invalidTime() {
    throw new BadRequestException({
      code: 'INVALID_TIME',
      message: 'Invalid time format',
    });
  }
}
