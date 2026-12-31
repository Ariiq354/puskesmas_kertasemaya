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
  const { nama, path_image, message } = body;

  const [testimoni] = await db
    .insert(tbTestimoni)
    .values({
      nama,
      path_image,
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
  const { id_testimoni } = body;

  const [testimoni] = await db
    .delete(tbTestimoni)
    .where(eq(tbTestimoni.id_testimoni, id_testimoni))
    .returning();

  return NextResponse.json(testimoni);
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return new NextResponse("Unauthenticated", { status: 403 });
  }

  const body = await req.json();
  const { id_testimoni, nama, path_image, message } = body;

  const [testimoni] = await db
    .update(tbTestimoni)
    .set({
      nama,
      path_image,
      message,
    })
    .where(eq(tbTestimoni.id_testimoni, id_testimoni))
    .returning();

  return NextResponse.json(testimoni);
}

export async function GET() {
  const data = await db.select().from(tbTestimoni).orderBy(desc(tbTestimoni.created_at)).limit(10);

  return NextResponse.json(data);
}
