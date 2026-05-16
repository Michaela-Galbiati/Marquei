import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  // =========================
  // REGISTER
  // =========================
  async register(data: RegisterDto) {
    const userExists = await this.prisma.user.findUnique({
      where: {
        email: data.email,
      },
    });

    if (userExists) {
      throw new BadRequestException('User already exists');
    }

    const allowedRoles = [Role.MANAGER, Role.PROFESSIONAL, Role.CUSTOMER];

    const role: Role = data.role?.trim().toUpperCase() as Role;

    if (!allowedRoles.includes(role)) {
      throw new BadRequestException('Invalid role');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    return await this.prisma.$transaction(async (tx) => {
      // =====================
      // CREATE USER
      // =====================
      const user = await tx.user.create({
        data: {
          name: data.name,
          email: data.email,
          password: hashedPassword,
          role,
        },
      });

      let professionalId: string | null = null;

      // =====================
      // CREATE PROFESSIONAL
      // =====================
      if (role === Role.PROFESSIONAL) {
        const professional = await tx.professional.create({
          data: {
            userId: user.id,
          },
        });

        professionalId = professional.id;
      }

      return {
        id: user.id,
        professionalId,
        name: user.name,
        email: user.email,
        role: user.role,
      };
    });
  }
  // =========================
  // LOGIN
  // =========================
  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      access_token: token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }
}
