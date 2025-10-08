import { compare } from 'bcrypt';
import { NextAuthOptions, getServerSession } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { prisma } from '@/lib/db';
import { Role } from '@prisma/client';
import { ZodError, z } from 'zod';
import { rateLimit } from '@/lib/rate-limit';

const credentialsSchema = z.object({
  email: z.string().email('Введите корректный email'),
  password: z.string().min(6, 'Пароль должен содержать минимум 6 символов')
});

export const authOptions: NextAuthOptions = {
  session: {
    strategy: 'jwt'
  },
  pages: {
    signIn: '/login'
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Пароль', type: 'password' }
      },
      async authorize(credentials) {
        try {
          const parsed = credentialsSchema.parse(credentials);
          const limit = rateLimit(`auth-login:${parsed.email}`);
          if (!limit.success) {
            throw new Error('Слишком много попыток входа. Попробуйте позже.');
          }
          const user = await prisma.user.findUnique({ where: { email: parsed.email } });

          if (!user) {
            throw new Error('Пользователь не найден');
          }
          if (!user.isActive || user.role === Role.PENDING) {
            throw new Error('Доступ ожидает подтверждения администратором');
          }
          const isValid = await compare(parsed.password, user.passwordHash);
          if (!isValid) {
            throw new Error('Неверный пароль');
          }

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role
          } as any;
        } catch (error) {
          if (error instanceof ZodError) {
            throw new Error(error.issues.map((issue) => issue.message).join('\n'));
          }
          throw error;
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
      }
      const dbUser = await prisma.user.findUnique({ where: { email: token.email ?? '' } });
      if (dbUser) {
        token.role = dbUser.role;
        token.sub = dbUser.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub as string;
        session.user.role = token.role as Role;
      }
      return session;
    }
  }
};

export async function getAuthSession() {
  return getServerSession(authOptions);
}
