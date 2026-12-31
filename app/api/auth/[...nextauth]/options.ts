import type { NextAuthOptions } from "next-auth";
import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import CredentialsProvider from "next-auth/providers/credentials";

import { db } from "@/db";
import { tbUser } from "@/db/schema";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        username: { label: "Username", type: "text", placeholder: "user" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          throw new Error("Missing credentials");
        }

        const [user] = await db
          .select({
            id: tbUser.id_user,
            username: tbUser.username,
            password: tbUser.password,
            role: tbUser.role,
          })
          .from(tbUser)
          .where(eq(tbUser.username, credentials.username))
          .limit(1);

        if (!user) {
          throw new Error("No User Found");
        }

        if (user.role !== "1") {
          throw new Error("User is not approved");
        }

        const passwordMatch = await bcrypt.compare(credentials.password, user.password);

        if (!passwordMatch) {
          throw new Error("Wrong Password");
        }

        return {
          id: String(user.id),
          name: user.username,
        };
      },
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 60 * 60,
  },
};
