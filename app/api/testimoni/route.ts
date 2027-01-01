import { desc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { db } from "@/db";
import { tbTestimoni } from "@/db/schema";
import { authOptions } from "../auth/[...nextauth]/options";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return new NextResponse("Unauthenticated", { status: 403 });
  }

  const body = await req.json();
  const { nama, pathImage, message } = body;

  const [testimoni] = await db
    .insert(tbTestimoni)
    .values({
      nama,
      pathImage,
      message,
    })
    .returning();

  return NextResponse.json(testimoni);
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return new NextResponse("Unauthenticated", { status: 403 });
  }

  const body = await req.json();
  const { idTestimoni } = body;

  const [testimoni] = await db
    .delete(tbTestimoni)
    .where(eq(tbTestimoni.idTestimoni, idTestimoni))
    .returning();

  return NextResponse.json(testimoni);
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return new NextResponse("Unauthenticated", { status: 403 });
  }

  const body = await req.json();
  const { idTestimoni, nama, pathImage, message } = body;

  const [testimoni] = await db
    .update(tbTestimoni)
    .set({
      nama,
      pathImage,
      message,
    })
    .where(eq(tbTestimoni.idTestimoni, idTestimoni))
    .returning();

  return NextResponse.json(testimoni);
}

export async function GET() {
  const data = await db.select().from(tbTestimoni).orderBy(desc(tbTestimoni.createdAt)).limit(10);

  return NextResponse.json(data);
}
