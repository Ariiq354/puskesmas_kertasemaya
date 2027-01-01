import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { db } from "@/db";
import { tbBerita } from "@/db/schema";
import { authOptions } from "../auth/[...nextauth]/options";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return new NextResponse("Unauthenticated", { status: 403 });
  }

  const body = await req.json();
  const { nama, pathImage, penulis, deskripsi, konten, jenis } = body;

  const [berita] = await db
    .insert(tbBerita)
    .values({
      nama,
      pathImage,
      penulis,
      deskripsi,
      konten,
      jenis: jenis ?? "berita",
    })
    .returning();

  return NextResponse.json(berita);
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return new NextResponse("Unauthenticated", { status: 403 });
  }

  const body = await req.json();
  const { idBerita } = body;

  const [berita] = await db.delete(tbBerita).where(eq(tbBerita.idBerita, idBerita)).returning();

  return NextResponse.json(berita);
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return new NextResponse("Unauthenticated", { status: 403 });
  }

  const body = await req.json();
  const { idBerita, nama, pathImage, penulis, deskripsi, konten, jenis } = body;

  const [berita] = await db
    .update(tbBerita)
    .set({
      nama,
      pathImage,
      penulis,
      deskripsi,
      konten,
      ...(jenis ? { jenis } : {}),
    })
    .where(eq(tbBerita.idBerita, idBerita))
    .returning();

  return NextResponse.json(berita);
}
