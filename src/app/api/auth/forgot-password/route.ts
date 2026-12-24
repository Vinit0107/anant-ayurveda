import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { checkOrigin, clientIp, recordAttempt, tooManyAttempts } from '@/lib/security';
import { appUrl, sendMail } from '@/lib/mail';

const GENERIC = { message: 'If an account exists for that email, a password reset link has been sent.' };

export async function POST(req: Request) {
  const originError = checkOrigin(req);
  if (originError) return originError;
  try {
    const body = (await req.json().catch(() => null)) as { email?: unknown } | null;
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(GENERIC, { status: 200 });
    }
    const ip = clientIp(req);
    if (await tooManyAttempts(`reset:${email}`, 5, 60)) return NextResponse.json(GENERIC, { status: 200 });
    if (await tooManyAttempts(`reset-ip:${ip}`, 20, 60)) return NextResponse.json(GENERIC, { status: 200 });
    await recordAttempt(`reset:${email}`, false);
    await recordAttempt(`reset-ip:${ip}`, false);

    const user = await prisma.user.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
      select: { id: true, email: true, name: true },
    });
    if (user) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      await prisma.passwordResetToken.updateMany({
        where: { userId: user.id, usedAt: null },
        data: { usedAt: new Date() },
      });
      await prisma.passwordResetToken.create({
        data: { userId: user.id, tokenHash, expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
      });
      const link = `${appUrl()}/reset-password?token=${rawToken}`;
      await sendMail(
        user.email,
        'Reset your Anant Ayurveda password',
        `<p>Hello ${user.name},</p><p>We received a request to reset your password. This link is valid for 1 hour and can be used once:</p><p><a href="${link}">Reset password</a></p><p>If you did not request this, ignore this email — your password will not change.</p>`,
      );
    }
    return NextResponse.json(GENERIC, { status: 200 });
  } catch {
    return NextResponse.json(GENERIC, { status: 200 });
  }
}
