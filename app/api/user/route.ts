import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { db } from "@/db";
import { tbUser } from "@/db/schema";
import { authOptions } from "../auth/[...nextauth]/options";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return new NextResponse("Unauthenticated", { status: 403 });
  }

  const body = await req.json();
  const { username, role, email, password } = body;

  const [exist] = await db
    .select({ id_user: tbUser.id_user })
    .from(tbUser)
    .where(eq(tbUser.username, username))
    .limit(1);

  if (exist) {
    return new NextResponse("Username already exist", { status: 500 });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const [user] = await db
    .insert(tbUser)
    .values({
      username,
      email,
      password: hashedPassword,
      role,
    })
    .returning();

  return NextResponse.json(user);
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return new NextResponse("Unauthenticated", { status: 403 });
  }

  const body = await req.json();
  const { id } = body;

  const [user] = await db.delete(tbUser).where(eq(tbUser.id_user, id)).returning();

  return NextResponse.json(user);
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return new NextResponse("Unauthenticated", { status: 403 });
  }

  const body = await req.json();
  const { id, username, email, role, password } = body;

  const hashedPassword = await bcrypt.hash(password, 10);

  const [user] = await db
    .update(tbUser)
    .set({
      username,
      email,
      role,
      password: hashedPassword,
    })
    .where(eq(tbUser.id_user, id))
    .returning();

  return NextResponse.json(user);
}
