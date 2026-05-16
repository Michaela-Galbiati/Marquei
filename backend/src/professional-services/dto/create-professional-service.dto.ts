import { IsUUID } from 'class-validator';

export class CreateProfessionalServiceDto {
  @IsUUID()
  professionalId: string;

  @IsUUID()
  serviceId: string;
}
