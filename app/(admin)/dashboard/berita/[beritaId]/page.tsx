import { eq } from "drizzle-orm";

import { db } from "@/db";
import { tbBerita } from "@/db/schema";
import { BeritaForm } from "./components/berita-form";

const Dashboard = async ({ params }: { params: Promise<{ beritaId: string }> }) => {
  const { beritaId: beritaIdParam } = await params;
  const parsedId = beritaIdParam !== "new" ? Number.parseInt(beritaIdParam, 10) : Number.NaN;

  const berita = Number.isNaN(parsedId)
    ? null
    : ((await db.select().from(tbBerita).where(eq(tbBerita.id_berita, parsedId)).limit(1))[0] ??
      null);

  return (
    <div className="flex-col">
      <div className="flex-1 space-y-4 p-8 pt-6">
        <BeritaForm initialData={berita} />
      </div>
    </div>
  );
};

export default Dashboard;
