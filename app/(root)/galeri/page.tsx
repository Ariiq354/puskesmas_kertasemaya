import { desc } from "drizzle-orm";

import { db } from "@/db";
import { tbGaleri } from "@/db/schema";
import Client from "./components/client";

export const revalidate = 0;

export default async function Galeri() {
  const data = await db.select().from(tbGaleri).orderBy(desc(tbGaleri.created_at));

  return <Client data={data} />;
}
