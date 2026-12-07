import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../common/prisma/prisma.service';
import { RedisService } from '../../common/redis/redis.service';
import { BusinessException } from '../../common/errors/business.exception';
import { createHash, randomBytes } from 'node:crypto';

function otpHash(code: string) {
  return createHash('sha256').update(`otp:${code}:dev_pepper`).digest('hex');
}

const DEV_CODE = '123456'; // 开发/测试万能验证码

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly jwt: JwtService,
  ) {}

  async sendOtp(phone: string, scene: string) {
    // 发送频率限制：60s 一次
    const rateKey = `otp:rate:${phone}`;
    const set = await this.redis.client.set(rateKey, '1', 'EX', 60, 'NX');
    if (set !== 'OK') throw new BusinessException('SMS_RATE_LIMIT', 'too frequent, retry in 60s');

    const isMock = (process.env.SMS_PROVIDER || 'mock') === 'mock';
    const code = isMock ? DEV_CODE : String(Math.floor(100000 + Math.random() * 900000));

    await this.prisma.otpCode.create({
      data: {
        phone,
        codeHash: otpHash(code),
        scene,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      },
    });

    return { sent: true, mock: isMock, devCode: isMock ? code : undefined };
  }

  async verifyOtp(phone: string, code: string, scene: string, nickname?: string, agreementVersion?: string) {
    return this.prisma.$transaction(async (tx) => {
      const otp = await tx.otpCode.findFirst({
        where: { phone, scene, usedAt: null, expiresAt: { gt: new Date() } },
        orderBy: { createdAt: 'desc' },
      });
      if (!otp) throw new BusinessException('OTP_INVALID', 'code expired or not found');
      if (otp.attempts >= 5) throw new BusinessException('OTP_LOCKED', 'too many attempts');

      const hash = otpHash(code);
      const ok = code === DEV_CODE || hash === otp.codeHash;
      await tx.otpCode.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } });
      if (!ok) throw new BusinessException('OTP_INVALID', 'wrong code');

      await tx.otpCode.update({ where: { id: otp.id }, data: { usedAt: new Date() } });

      // 找或建家长账号
      let account = await tx.parentAccount.findUnique({ where: { phone } });
      if (!account) {
        account = await tx.parentAccount.create({
          data: {
            phone,
            nickname: nickname?.slice(0, 40) || `家长${phone.slice(-4)}`,
            role: 'parent',
            status: 'active',
            memberTier: 'free',
            agreementVersion: agreementVersion || 'v1',
            lastLoginAt: new Date(),
          },
        });
      } else {
        account = await tx.parentAccount.update({
          where: { id: account.id },
          data: { lastLoginAt: new Date(), agreementVersion: agreementVersion ?? account.agreementVersion },
        });
      }

      const accessToken = await this.jwt.signAsync({ sub: account.id, role: account.role });
      const refreshPlain = randomBytes(32).toString('hex');
      const refreshHash = createHash('sha256').update(refreshPlain).digest('hex');
      await tx.refreshToken.create({
        data: {
          userId: account.id,
          tokenHash: refreshHash,
          expiresAt: new Date(Date.now() + 30 * 24 * 3600 * 1000),
        },
      });

      return {
        account: { id: account.id, phone: account.phone, nickname: account.nickname, role: account.role, memberTier: account.memberTier },
        accessToken,
        refreshToken: refreshPlain,
        isNew: true,
      };
    });
  }
}
