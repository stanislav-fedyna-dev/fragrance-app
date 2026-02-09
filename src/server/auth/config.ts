import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { compare } from "bcryptjs";
import { eq } from "drizzle-orm";
import { type DefaultSession, type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";

import { env } from "~/env";
import { loginSchema } from "~/lib/validators";
import type { UserRole } from "~/lib/rbac";
import { db } from "~/server/db";
import {
  accounts,
  sessions,
  users,
  verificationTokens,
} from "~/server/db/schema";

/** Re-export UserRole from the single source of truth (rbac.ts). */
export type { UserRole } from "~/lib/rbac";

/**
 * Module augmentation for `next-auth` types.
 * Adds `role` and `id` to the session user object.
 */
declare module "next-auth" {
  interface Session extends DefaultSession {
    user: {
      id: string;
      role: UserRole;
    } & DefaultSession["user"];
  }
}

/**
 * NextAuth v5 configuration.
 * AC #1: Email + Password via Credentials provider
 * AC #2: Google OAuth (redirect-based, WebView-safe — no popup)
 * AC #3: Login with JWT session (30-day maxAge).
 *       NextAuth v5 Credentials provider doesn't support DB sessions natively.
 *       Architectural deviation documented — instant revocation requires
 *       future migration to DB sessions or token blacklist.
 * Role and ID are propagated through jwt → session callbacks.
 * Drizzle adapter handles Google OAuth account linking via DB.
 */
/**
 * Build providers list dynamically.
 * Google OAuth is only enabled when GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are set.
 * This prevents runtime crash when env vars are not configured (local dev without OAuth).
 */
const providers: NextAuthConfig["providers"] = [];

if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    Google({
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    })
  );
}

providers.push(
  Credentials({
    name: "credentials",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const parsed = loginSchema.safeParse(credentials);
      if (!parsed.success) return null;

      const { email, password } = parsed.data;

      const user = await db.query.users.findFirst({
        where: eq(users.email, email),
      });

      if (!user?.passwordHash) return null;

      const isValid = await compare(password, user.passwordHash);
      if (!isValid) return null;

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
      };
    },
  })
);

export const authConfig = {
  providers,
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id;
        // Fetch role from DB (user object from authorize doesn't include role)
        const dbUser = await db.query.users.findFirst({
          where: eq(users.id, user.id!),
          columns: { role: true },
        });
        token.role = dbUser?.role ?? "buyer";
      }
      // Refresh role on session update
      if (trigger === "update" && token.id) {
        const dbUser = await db.query.users.findFirst({
          where: eq(users.id, token.id as string),
          columns: { role: true },
        });
        token.role = dbUser?.role ?? "buyer";
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.role = token.role as UserRole;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
