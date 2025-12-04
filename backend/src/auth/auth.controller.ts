import { Body, Controller, Post, UnauthorizedException } from '@nestjs/common';

class LoginDto {
  email: string;
  password: string;
}

@Controller('auth')
export class AuthController {
  @Post('login')
  login(@Body() body: LoginDto) {
    const adminEmail = process.env.ADMIN_EMAIL ?? 'admin@pi-cto.top';
    const adminPassword = process.env.ADMIN_PASSWORD ?? 'CSBootcamp2025!!';

    if (body.email !== adminEmail || body.password !== adminPassword) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const accessToken = 'dummy-token-' + Date.now().toString(36);

    return {
      accessToken,
      user: {
        id: 1,
        email: adminEmail,
        role: 'admin',
      },
    };
  }
}
