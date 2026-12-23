import { Body, Controller, Post, UseGuards, ForbiddenException } from '@nestjs/common';

import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './roles.decorator';
import { AuthService } from './auth.service';

import { LoginDto } from './dto/login.dto';

import { RegisterDto } from './dto/register.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  register(@Body() body: RegisterDto) {
    if (process.env.PUBLIC_DEMO_MODE === "true") throw new ForbiddenException("Account creation is disabled in the public demo");
    if (body.role === 'MANAGER') throw new ForbiddenException('Use the management panel');
    return this.authService.register(body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MANAGER')
  @Post('users')
  createUser(@Body() body: RegisterDto) {
    if (process.env.PUBLIC_DEMO_MODE === "true") throw new ForbiddenException("Account creation is disabled in the public demo");
    return this.authService.register(body);
  }

  @Post('login')
  login(@Body() body: LoginDto) {
    return this.authService.login(body.email, body.password);
  }
}
