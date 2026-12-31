import { db } from "@/db";
import { tbUser } from "@/db/schema";
import { Client } from "./components/client";

export const revalidate = 0;

export default async function Dashboard() {
  const data = await db
    .select({
      id_user: tbUser.id_user,
      role: tbUser.role,
      username: tbUser.username,
      email: tbUser.email,
    })
    .from(tbUser);

  return (
    <div className="flex-col">
      <div className="flex-1 space-y-4 p-8 pt-6">
        <Client data={data} />
      </div>
    </div>
  );
}
