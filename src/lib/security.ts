import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

/** Admin allowlist. Defaults to the owner; override with ADMIN_EMAILS (comma-separated). */
export function adminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS?.trim();
  const list = raw ? raw.split(',') : ['vinitpathak16@gmail.com'];
  return list.map((e) => e.trim().toLowerCase()).filter(Boolean);
}

export function isAllowlistedAdmin(email: string | null | undefined): boolean {
  return !!email && adminEmails().includes(email.trim().toLowerCase());
}

export type SessionUser = { id: string; name: string; email: string; role: string };

/** Resolve the signed-in user from the DB (never trust JWT role claims alone). */
export async function requireUser(): Promise<SessionUser | NextResponse> {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.trim().toLowerCase();
  if (!email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const user = await prisma.user.findFirst({
    where: { email: { equals: email, mode: 'insensitive' } },
    select: { id: true, name: true, email: true, role: true, tokenVersion: true },
  });
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const tokenVersion = (session as { tokenVersion?: number }).tokenVersion;
  if (typeof tokenVersion === 'number' && tokenVersion !== user.tokenVersion) {
    return NextResponse.json({ error: 'Session expired. Please sign in again.' }, { status: 401 });
  }
  return user;
}

/** Admin = ADMIN role in DB AND allowlisted email. Both, always server-side. */
export async function requireAdmin(): Promise<SessionUser | NextResponse> {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  if (user.role !== 'ADMIN' || !isAllowlistedAdmin(user.email)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  return user;
}

/** CSRF/origin check for mutating requests. */
export function checkOrigin(req: Request): NextResponse | null {
  const origin = req.headers.get('origin');
  if (!origin) return null; // non-browser clients; session cookie is SameSite=Lax
  const host = req.headers.get('host');
  try {
    if (new URL(origin).host !== host) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  return null;
}

export function clientIp(req: Request): string {
  return (req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown').slice(0, 64);
}

/** DB-backed rate limit: max failures per bucket in the window. Fails open on DB errors for availability of login, closed for reset via caller choice. */
export async function tooManyAttempts(bucket: string, max: number, windowMinutes: number): Promise<boolean> {
  try {
    const since = new Date(Date.now() - windowMinutes * 60_000);
    const count = await prisma.loginAttempt.count({
      where: { bucket, success: false, createdAt: { gte: since } },
    });
    return count >= max;
  } catch {
    return false;
  }
}

export async function recordAttempt(bucket: string, success: boolean): Promise<void> {
  try {
    await prisma.loginAttempt.create({ data: { bucket, success } });
  } catch {
    // never block auth on audit/rate-limit storage
  }
}

export async function audit(adminId: string, action: string, orderId?: string, detail?: string): Promise<void> {
  try {
    await prisma.adminAuditLog.create({ data: { adminId, action, orderId, detail } });
  } catch {
    // audit failure must not break the admin action; detail contains no PII
  }
}
