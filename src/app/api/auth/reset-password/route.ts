import { NextResponse } from 'next/server';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { checkOrigin, clientIp, recordAttempt, tooManyAttempts } from '@/lib/security';

export async function POST(req: Request) {
  const originError = checkOrigin(req);
  if (originError) return originError;
  try {
    const body = (await req.json().catch(() => null)) as { token?: unknown; password?: unknown } | null;
    const token = typeof body?.token === 'string' ? body.token : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!/^[a-f0-9]{64}$/.test(token)) {
      return NextResponse.json({ error: 'This reset link is invalid or has expired.' }, { status: 400 });
    }
    if (password.length < 8 || password.length > 128) {
      return NextResponse.json({ error: 'Password must be 8 to 128 characters.' }, { status: 400 });
    }
    const ip = clientIp(req);
    if (await tooManyAttempts(`reset-use-ip:${ip}`, 20, 60)) {
      return NextResponse.json({ error: 'Too many attempts. Please try again later.' }, { status: 429 });
    }
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash } });
    if (!record || record.usedAt || record.expiresAt < new Date()) {
      await recordAttempt(`reset-use-ip:${ip}`, false);
      return NextResponse.json({ error: 'This reset link is invalid or has expired.' }, { status: 400 });
    }
    const hashed = await bcrypt.hash(password, 12);
    await prisma.$transaction([
      prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
      prisma.user.update({
        where: { id: record.userId },
        data: { password: hashed, tokenVersion: { increment: 1 } },
      }),
    ]);
    return NextResponse.json({ message: 'Password updated. Please sign in with your new password.' });
  } catch {
    return NextResponse.json({ error: 'Unable to reset password. Please try again.' }, { status: 500 });
  }
}
