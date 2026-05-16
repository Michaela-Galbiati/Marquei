import { IsDateString, IsUUID } from 'class-validator';

export class CreateAppointmentDto {
  @IsUUID()
  customerId: string;

  @IsUUID()
  professionalId: string;

  @IsUUID()
  serviceId: string;

  @IsDateString()
  startAt: string;
}
