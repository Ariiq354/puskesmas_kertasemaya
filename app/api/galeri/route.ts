import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { db } from "@/db";
import { tbGaleri } from "@/db/schema";
import { authOptions } from "../auth/[...nextauth]/options";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return new NextResponse("Unauthenticated", { status: 403 });
  }

  const body = await req.json();
  const { nama, jenis, path, konten } = body;

  const [galeri] = await db
    .insert(tbGaleri)
    .values({
      nama,
      jenis,
      path,
      konten,
    })
    .returning();

  return NextResponse.json(galeri);
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return new NextResponse("Unauthenticated", { status: 403 });
  }

  const body = await req.json();
  const { id_galeri } = body;

  const [galeri] = await db.delete(tbGaleri).where(eq(tbGaleri.id_galeri, id_galeri)).returning();

  return NextResponse.json(galeri);
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return new NextResponse("Unauthenticated", { status: 403 });
  }

  const body = await req.json();
  const { id_galeri, nama, jenis, path, konten } = body;

  const [galeri] = await db
    .update(tbGaleri)
    .set({
      nama,
      ...(jenis ? { jenis } : {}),
      path,
      konten,
    })
    .where(eq(tbGaleri.id_galeri, id_galeri))
    .returning();

  return NextResponse.json(galeri);
}
