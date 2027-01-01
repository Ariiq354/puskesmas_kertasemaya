import { hashPassword } from "better-auth/crypto";
import { and, eq, ne, or } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { db } from "@/db";
import { account, session as sessionTable, user as userTable } from "@/db/schema";
import { getAdminSession } from "@/lib/auth-session";

const createUserSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_.]+$/),
  email: z.email(),
  role: z.enum(["admin", "user"]),
  password: z.string().min(6).max(100),
});

const updateUserSchema = z.object({
  id: z.number().int().positive(),
  username: z
    .string()
    .trim()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_.]+$/),
  email: z.email(),
  role: z.enum(["admin", "user"]),
  password: z
    .string()
    .max(100)
    .optional()
    .refine((val) => !val || val.length >= 6, "Password must contain at least 6 characters"),
});

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return new NextResponse("Unauthenticated", { status: 403 });
  }

  const parsed = createUserSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return new NextResponse("Invalid user data", { status: 400 });
  }

  const normalizedUsername = parsed.data.username.toLowerCase();
  const normalizedEmail = parsed.data.email.trim().toLowerCase();

  const [existing] = await db
    .select({ id: userTable.id, username: userTable.username, email: userTable.email })
    .from(userTable)
    .where(or(eq(userTable.username, normalizedUsername), eq(userTable.email, normalizedEmail)))
    .limit(1);

  if (existing) {
    const message =
      existing.username === normalizedUsername ? "Username already exist" : "Email already exist";
    return new NextResponse(message, { status: 409 });
  }

  const hashedPassword = await hashPassword(parsed.data.password);

  const created = await db.transaction(async (tx) => {
    const [newUser] = await tx
      .insert(userTable)
      .values({
        name: parsed.data.username,
        username: normalizedUsername,
        displayUsername: parsed.data.username,
        email: normalizedEmail,
        emailVerified: true,
        role: parsed.data.role,
      })
      .returning({
        id: userTable.id,
        username: userTable.username,
        email: userTable.email,
        role: userTable.role,
      });

    await tx.insert(account).values({
      userId: newUser.id,
      accountId: String(newUser.id),
      providerId: "credential",
      password: hashedPassword,
    });

    return newUser;
  });

  return NextResponse.json(created);
}

export async function DELETE(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return new NextResponse("Unauthenticated", { status: 403 });
  }

  const body = (await req.json().catch(() => null)) as { id?: number } | null;
  const id = typeof body?.id === "number" ? body.id : Number.NaN;
  if (!Number.isInteger(id) || id <= 0) {
    return new NextResponse("Invalid user id", { status: 400 });
  }

  if (String(id) === session.user.id) {
    return new NextResponse("Cannot delete your own account", { status: 400 });
  }

  const [deleted] = await db.delete(userTable).where(eq(userTable.id, id)).returning({
    id: userTable.id,
    username: userTable.username,
    email: userTable.email,
    role: userTable.role,
  });

  return NextResponse.json(deleted ?? null);
}

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return new NextResponse("Unauthenticated", { status: 403 });
  }

  const parsed = updateUserSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return new NextResponse("Invalid user data", { status: 400 });
  }

  const { id, username, email, role, password } = parsed.data;
  const normalizedUsername = username.toLowerCase();
  const normalizedEmail = email.trim().toLowerCase();

  const [conflict] = await db
    .select({ id: userTable.id, username: userTable.username })
    .from(userTable)
    .where(
      and(
        ne(userTable.id, id),
        or(eq(userTable.username, normalizedUsername), eq(userTable.email, normalizedEmail)),
      ),
    )
    .limit(1);

  if (conflict) {
    const message =
      conflict.username === normalizedUsername ? "Username already exist" : "Email already exist";
    return new NextResponse(message, { status: 409 });
  }

  const hashedPassword = password ? await hashPassword(password) : null;

  const updated = await db.transaction(async (tx) => {
    const [nextUser] = await tx
      .update(userTable)
      .set({
        name: username,
        username: normalizedUsername,
        displayUsername: username,
        email: normalizedEmail,
        role,
      })
      .where(eq(userTable.id, id))
      .returning({
        id: userTable.id,
        username: userTable.username,
        email: userTable.email,
        role: userTable.role,
      });

    if (hashedPassword) {
      const [existingAccount] = await tx
        .select({ id: account.id })
        .from(account)
        .where(and(eq(account.userId, id), eq(account.providerId, "credential")))
        .limit(1);

      if (existingAccount) {
        await tx
          .update(account)
          .set({ password: hashedPassword })
          .where(eq(account.id, existingAccount.id));
      } else {
        await tx.insert(account).values({
          userId: id,
          accountId: String(id),
          providerId: "credential",
          password: hashedPassword,
        });
      }
    }

    if (role !== "admin") {
      await tx.delete(sessionTable).where(eq(sessionTable.userId, id));
    }

    return nextUser;
  });

  return NextResponse.json(updated ?? null);
}
