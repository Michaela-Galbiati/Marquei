import { IsEmail, IsEnum, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @MinLength(6)
  password: string;

  @IsEnum(['MANAGER', 'PROFESSIONAL', 'CUSTOMER'])
  role: 'MANAGER' | 'PROFESSIONAL' | 'CUSTOMER';
}
