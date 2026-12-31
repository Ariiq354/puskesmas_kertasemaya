import { desc } from "drizzle-orm";

import { db } from "@/db";
import { tbBerita } from "@/db/schema";
import Client from "./components/client";

export const revalidate = 0;

export default async function Berita() {
  const data = await db.select().from(tbBerita).orderBy(desc(tbBerita.created_at));

  return <Client data={data} />;
}
