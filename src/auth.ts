import bcrypt from "bcryptjs";
import NextAuth, { type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";

import { connectToDatabase } from "@/lib/mongodb";
import { loginSchema } from "@/lib/validations/auth.schema";
import User from "@/models/User";

type Role = "USER" | "ADMIN";

const providers: NonNullable<NextAuthConfig["providers"]> = [
  Credentials({
    name: "Email and password",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const parsed = loginSchema.safeParse(credentials);
      if (!parsed.success) {
        return null;
      }

      const { email, password } = parsed.data;
      await connectToDatabase();

      const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
      if (!user?.password) {
        return null;
      }

      const passwordMatches = await bcrypt.compare(password, user.password);
      if (!passwordMatches) {
        return null;
      }

      return {
        id: String(user._id),
        name: user.name,
        email: user.email,
        image: user.image ?? "",
        role: user.role ?? "USER",
      };
    },
  }),
];

// Google is only registered when credentials exist, so a fresh clone with empty
// AUTH_GOOGLE_ID / AUTH_GOOGLE_SECRET still boots without throwing.
if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
  providers.push(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    })
  );
}

export const authConfig: NextAuthConfig = {
  trustHost: true,
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers,
  callbacks: {
    async jwt({ token, user, account }) {
      // Credentials sign-in hands us the local user with its role already set.
      if (user) {
        const authed = user as { id?: string; role?: Role };
        if (authed.role) {
          token.id = authed.id ?? token.sub;
          token.role = authed.role;
        }
      }

      // OAuth sign-ins carry Google's identifiers, so the first sign-in creates
      // a local USER record and the token keeps pointing at our own id.
      if (account?.provider === "google" && token.email) {
        await connectToDatabase();
        const dbUser = await User.findOneAndUpdate(
          { email: token.email.toLowerCase() },
          {
            $setOnInsert: {
              name: token.name ?? token.email,
              email: token.email.toLowerCase(),
              image: (token.picture as string | undefined) ?? "",
              role: "USER",
            },
          },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        token.id = String(dbUser._id);
        token.role = dbUser.role ?? "USER";
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string | undefined) ?? token.sub ?? "";
        session.user.role = (token.role as Role | undefined) ?? "USER";
      }
      return session;
    },
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);

export const isGoogleEnabled = Boolean(
  process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
);
