import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { recordSignIn, currentRole } from "@/lib/accounts/session";
import { isRole } from "@/lib/auth/roles";
import type { Role } from "@/lib/generated/prisma/enums";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      image?: string | null;
      /** The account's own role, read from the database on every request. */
      role: Role;
    };
  }
}

// AUTH_SECRET, AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET are read from the environment by Auth.js.
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  session: { strategy: "jwt" },
  callbacks: {
    async signIn({ profile }) {
      // Only accept Google accounts whose email Google has verified.
      return Boolean(profile?.email && profile.email_verified);
    },
    async jwt({ token, profile }) {
      if (profile?.email) {
        token.userId = await recordSignIn({
          email: profile.email,
          name: profile.name ?? null,
          image: typeof profile.picture === "string" ? profile.picture : null,
        });
      }
      if (typeof token.userId !== "string") return token;
      // Roles are managed on the accounts page, so a change takes effect on the next request.
      const role = await currentRole(token.userId);
      if (!role) return null;
      token.role = role;
      return token;
    },
    async session({ session, token }) {
      if (typeof token.userId === "string") session.user.id = token.userId;
      if (isRole(token.role)) session.user.role = token.role;
      return session;
    },
  },
});
