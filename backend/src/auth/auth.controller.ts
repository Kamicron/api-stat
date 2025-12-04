import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt.guard';
import { Roles } from './roles.decorator';
import { RolesGuard } from './roles.guard';

class LoginDto {
  email: string;
  password: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() body: LoginDto) {
    const { email, password } = body;
    return this.authService.login(email, password);
  }

  // Exemple de route protégée pour tester rapidement
  @Get('admin-ping')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  adminPing() {
    return { ok: true, message: 'You are admin' };
  }
}
