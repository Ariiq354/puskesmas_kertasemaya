import { eq } from "drizzle-orm";

import { db } from "@/db";
import { tbGaleri } from "@/db/schema";
import { VideoForm } from "./components/video-form";

const Dashboard = async ({ params }: { params: Promise<{ videoId: string }> }) => {
  const { videoId: videoIdParam } = await params;
  const parsedId = videoIdParam !== "new" ? Number.parseInt(videoIdParam, 10) : Number.NaN;

  const video = Number.isNaN(parsedId)
    ? null
    : ((await db.select().from(tbGaleri).where(eq(tbGaleri.id_galeri, parsedId)).limit(1))[0] ??
      null);

  return (
    <div className="flex-col">
      <div className="flex-1 space-y-4 p-8 pt-6">
        <VideoForm initialData={video} />
      </div>
    </div>
  );
};

export default Dashboard;
