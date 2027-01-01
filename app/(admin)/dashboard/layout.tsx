import { redirect } from "next/navigation";
import React from "react";

import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import { getAdminSession } from "@/lib/auth-session";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1">
        <Topbar />
        {children}
      </div>
    </div>
  );
}
