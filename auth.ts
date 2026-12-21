import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { displayNameFor } from "@/lib/display-name";
import { prisma } from "@/lib/prisma";
import {
  isDevAuthBypassEnabled,
  normalizeEmail,
  resolveRole,
} from "@/lib/rbac";

const providers = [
  Google({
    allowDangerousEmailAccountLinking: false,
  }),
  ...(isDevAuthBypassEnabled()
    ? [
        Credentials({
          id: "dev-bypass",
          name: "Dev Bypass",
          credentials: {
            email: { label: "Email", type: "email" },
            name: { label: "Name", type: "text" },
          },
          async authorize(credentials) {
            if (!isDevAuthBypassEnabled()) return null;
            const email = normalizeEmail(String(credentials?.email ?? ""));
            if (!email) return null;
            const name = String(credentials?.name ?? "").trim() || email;
            return { id: email, email, name };
          },
        }),
      ]
    : []),
];

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers,
  callbacks: {
    async signIn({ user }) {
      const email = normalizeEmail(user.email);
      if (!email) return false;
      await prisma.user.upsert({
        where: { email },
        update: {
          name: user.name ?? undefined,
          image: user.image ?? undefined,
        },
        create: {
          email,
          name: user.name ?? null,
          image: user.image ?? null,
        },
      });
      return true;
    },
    async jwt({ token, user }) {
      const email = normalizeEmail(user?.email ?? token.email);
      if (email) {
        token.email = email;
        token.role = resolveRole(email);
        token.displayName = displayNameFor({
          email,
          name: user?.name ?? token.name,
        });
      }
      return token;
    },
    async session({ session, token }) {
      const email = normalizeEmail(token.email ?? session.user?.email);
      if (session.user) {
        session.user.email = email;
        session.user.role = resolveRole(email);
        session.user.displayName = displayNameFor({
          email,
          name: session.user.name,
        });
      }
      return session;
    },
  },
});
