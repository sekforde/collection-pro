import NextAuth, {
  type DefaultSession,
  type NextAuthOptions,
  getServerSession,
} from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { db } from "./src/lib/db";
import { Role } from "./src/generated/enums";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
      projectId?: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    role: Role;
    projectId?: string | null;
  }
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(db),
  session: {
    strategy: "jwt" as const,
  },
  providers: [
    Credentials({
      name: "Dev Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
      },
      async authorize(credentials) {
        if (!credentials?.email) return null;

        const user = await db.user.findUnique({
          where: { email: credentials.email },
        });

        // For now, any seeded email is allowed without password in dev.
        if (!user) return null;
        return user;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        // @ts-expect-error role added via module augmentation
        token.role = user.role;
        // @ts-expect-error projectId added via module augmentation
        token.projectId = user.projectId ?? null;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        // @ts-expect-error id on token
        session.user.id = token.id as string;
        // @ts-expect-error role on token
        session.user.role = token.role as Role;
        // @ts-expect-error projectId on token
        session.user.projectId = (token.projectId as string | null) ?? null;
      }
      return session;
    },
  },
};

export const authHandler = NextAuth(authOptions);

export const getAuthSession = () => getServerSession(authOptions);
