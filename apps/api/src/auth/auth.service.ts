import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { hashPassword, verifyPassword } from './password';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async register(input: { username: string; password: string; displayName?: string }) {
    const username = input.username?.trim();
    if (!username || !input.password || input.password.length < 6) {
      throw new BadRequestException('username and password length >= 6 are required');
    }

    const existing = await this.prisma.user.findUnique({ where: { username } });
    if (existing) {
      throw new BadRequestException('username already exists');
    }

    const user = await this.prisma.user.create({
      data: {
        username,
        displayName: input.displayName?.trim() || username,
        passwordHash: hashPassword(input.password)
      }
    });

    return this.toAuthResult(user);
  }

  async login(input: { username: string; password: string }) {
    const user = await this.prisma.user.findUnique({ where: { username: input.username?.trim() } });
    if (!user || !verifyPassword(input.password, user.passwordHash)) {
      throw new UnauthorizedException('invalid username or password');
    }

    return this.toAuthResult(user);
  }

  private toAuthResult(user: { id: string; username: string; displayName: string }) {
    return {
      user: {
        id: user.id,
        username: user.username,
        displayName: user.displayName
      },
      token: Buffer.from(`${user.id}:${user.username}`).toString('base64url')
    };
  }
}
