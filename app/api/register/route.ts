import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

import { db } from "@/db";
import { tbUser } from "@/db/schema";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { username, email, password } = body;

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
    })
    .returning();

  return NextResponse.json(user);
}
