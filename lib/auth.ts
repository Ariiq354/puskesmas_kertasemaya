import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import { APIError, betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins/admin";
import { username } from "better-auth/plugins/username";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { relations } from "@/db/relations";
import * as schema from "@/db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      ...schema,
      relations,
    },
    transaction: true,
  }),
  advanced: {
    database: {
      generateId: "serial",
      joins: true,
    },
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 60,
    },
  },
  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
    minPasswordLength: 6,
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const userId = Number(session.userId);
          if (Number.isNaN(userId)) {
            throw new APIError("FORBIDDEN", {
              message: "User is not approved",
            });
          }

          const [foundUser] = await db
            .select({ role: schema.user.role })
            .from(schema.user)
            .where(eq(schema.user.id, userId))
            .limit(1);

          if (!foundUser || foundUser.role !== "admin") {
            throw new APIError("FORBIDDEN", {
              message: "User is not approved",
            });
          }
        },
      },
    },
  },
  plugins: [username(), admin(), nextCookies()],
});
