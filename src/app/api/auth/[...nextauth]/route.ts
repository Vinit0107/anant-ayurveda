import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import type { NextAuthOptions } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { recordAttempt, tooManyAttempts } from '@/lib/security';

// Precomputed bcrypt hash used to keep timing uniform for unknown emails.
const DUMMY_HASH = '$2b$10$CwTycUXWue0Thq9StjUM0uJ8jYxqJ6yQzQyQyQyQyQyQyQyQyQyQy';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials, req) {
        const email = credentials?.email?.trim().toLowerCase();
        const password = credentials?.password;
        if (!email || !password || password.length > 128) return null;

        const ip = (req?.headers?.['x-forwarded-for'] as string | undefined)?.split(',')[0]?.trim() || 'unknown';
        // Lockout: 10 failures / 15 min per email, 30 / 15 min per IP.
        if (await tooManyAttempts(email, 10, 15)) return null;
        if (await tooManyAttempts(`ip:${ip}`, 30, 15)) return null;

        const user = await prisma.user.findFirst({
          where: { email: { equals: email, mode: 'insensitive' } },
        });

        const valid = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);
        if (!user || !valid) {
          await recordAttempt(email, false);
          await recordAttempt(`ip:${ip}`, false);
          return null;
        }
        await recordAttempt(email, true);
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          tokenVersion: user.tokenVersion,
        } as { id: string; name: string; email: string };
      },
    }),
  ],
  session: { strategy: 'jwt', maxAge: 7 * 24 * 60 * 60, updateAge: 24 * 60 * 60 },
  jwt: { maxAge: 7 * 24 * 60 * 60 },
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const u = user as unknown as { role?: string; tokenVersion?: number };
        token.role = u.role;
        token.tokenVersion = u.tokenVersion;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        Object.assign(session.user, { id: token.sub, role: token.role });
        Object.assign(session, { tokenVersion: token.tokenVersion });
      }
      return session;
    },
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
