import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

export interface AuthUser {
  id: number;
  email: string;
  password: string;
  role: 'admin' | 'user';
}

@Injectable()
export class AuthService {
  private readonly adminUser: AuthUser;

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    const email = this.configService.get<string>('ADMIN_EMAIL');
    const password = this.configService.get<string>('ADMIN_PASSWORD');

    this.adminUser = {
      id: 1,
      email: email ?? '',
      password: password ?? '',
      role: 'admin',
    };
  }

  async validateUser(email: string, password: string): Promise<AuthUser> {
    if (!this.adminUser.email || !this.adminUser.password) {
      throw new UnauthorizedException('Admin user not configured');
    }

    const isSameUser = email === this.adminUser.email;
    const isSamePassword = password === this.adminUser.password;

    if (!isSameUser || !isSamePassword) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.adminUser;
  }

  async login(email: string, password: string) {
    const user = await this.validateUser(email, password);

    const payload = { sub: user.id, email: user.email, role: user.role };
    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    };
  }
}
