import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { isAllowlistedAdmin } from '@/lib/security';

export const metadata: Metadata = {
  title: 'Order Management | Anant Ayurveda',
  description: 'Manage Anant Ayurveda orders.',
  robots: { index: false, follow: false },
};
export const dynamic = 'force-dynamic';

/** Server-side admin gate: ADMIN role in DB + allowlisted email, checked on every request. */
export default async function AdminOrdersLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.trim().toLowerCase();
  if (!email) redirect('/');
  const user = await prisma.user.findFirst({
    where: { email: { equals: email, mode: 'insensitive' } },
    select: { role: true, email: true },
  }).catch(() => null);
  if (!user || user.role !== 'ADMIN' || !isAllowlistedAdmin(user.email)) redirect('/');
  return children;
}
