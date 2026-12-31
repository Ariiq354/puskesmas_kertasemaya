import { eq } from "drizzle-orm";

import { db } from "@/db";
import { tbGaleri } from "@/db/schema";
import { Client } from "./components/client";

export const revalidate = 0;

export default async function Dashboard() {
  const data = await db.select().from(tbGaleri).where(eq(tbGaleri.jenis, "video"));

  return (
    <div className="flex-col">
      <div className="flex-1 space-y-4 p-8 pt-6">
        <Client data={data} />
      </div>
    </div>
  );
}
