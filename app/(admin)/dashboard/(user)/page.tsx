import { db } from "@/db";
import { user } from "@/db/schema";
import { Client } from "./components/client";

export const revalidate = 0;

export default async function Dashboard() {
  const data = await db
    .select({
      id: user.id,
      role: user.role,
      username: user.username,
      email: user.email,
    })
    .from(user);

  return (
    <div className="flex-col">
      <div className="flex-1 space-y-4 p-8 pt-6">
        <Client data={data} />
      </div>
    </div>
  );
}
