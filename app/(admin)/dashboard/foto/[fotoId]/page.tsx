import { eq } from "drizzle-orm";

import { db } from "@/db";
import { tbGaleri } from "@/db/schema";
import { FotoForm } from "./components/foto-form";

const Dashboard = async ({ params }: { params: Promise<{ fotoId: string }> }) => {
  const { fotoId: fotoIdParam } = await params;
  const parsedId = fotoIdParam !== "new" ? Number.parseInt(fotoIdParam, 10) : Number.NaN;

  const foto = Number.isNaN(parsedId)
    ? null
    : ((await db.select().from(tbGaleri).where(eq(tbGaleri.id_galeri, parsedId)).limit(1))[0] ??
      null);

  return (
    <div className="flex-col">
      <div className="flex-1 space-y-4 p-8 pt-6">
        <FotoForm initialData={foto} />
      </div>
    </div>
  );
};

export default Dashboard;
