import { eq } from "drizzle-orm";

import { db } from "@/db";
import { user as userTable } from "@/db/schema";
import { UserForm } from "./components/user-form";

export const revalidate = 0;

const Dashboard = async ({ params }: { params: Promise<{ userId: string }> }) => {
  const { userId: userIdParam } = await params;
  const parsedId = userIdParam !== "new" ? Number.parseInt(userIdParam, 10) : Number.NaN;

  const foundUser = Number.isNaN(parsedId)
    ? null
    : ((await db.select().from(userTable).where(eq(userTable.id, parsedId)).limit(1))[0] ?? null);

  return (
    <div className="flex-col">
      <div className="flex-1 space-y-4 p-8 pt-6">
        <UserForm initialData={foundUser} />
      </div>
    </div>
  );
};

export default Dashboard;
