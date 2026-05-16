import { IsArray, IsString, IsUUID } from 'class-validator';

export class CreateProfessionalDto {
  @IsUUID()
  userId: string;

  @IsArray()
  serviceIds: string[];
}
