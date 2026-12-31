import { eq } from "drizzle-orm";

import { db } from "@/db";
import { tbTestimoni } from "@/db/schema";
import { TestimoniForm } from "./components/testimoni-form";

const Dashboard = async ({ params }: { params: Promise<{ testimoniId: string }> }) => {
  const { testimoniId: testimoniIdParam } = await params;
  const parsedId = testimoniIdParam !== "new" ? Number.parseInt(testimoniIdParam, 10) : Number.NaN;

  const testimoni = Number.isNaN(parsedId)
    ? null
    : ((
        await db.select().from(tbTestimoni).where(eq(tbTestimoni.id_testimoni, parsedId)).limit(1)
      )[0] ?? null);

  return (
    <div className="flex-col">
      <div className="flex-1 space-y-4 p-8 pt-6">
        <TestimoniForm initialData={testimoni} />
      </div>
    </div>
  );
};

export default Dashboard;
