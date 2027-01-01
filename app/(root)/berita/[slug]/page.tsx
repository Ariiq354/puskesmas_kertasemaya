import { eq } from "drizzle-orm";
import Image from "next/image";

import { db } from "@/db";
import { tbBerita } from "@/db/schema";

function formatDateToDDMMYYYY(dateString: string | number | Date) {
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const parsedId = Number.parseInt(slug, 10);
  const data = Number.isNaN(parsedId)
    ? []
    : await db.select().from(tbBerita).where(eq(tbBerita.id_berita, parsedId));

  return (
    <div>
      {data.map((item) => (
        <div key={item.id_berita} className="container">
          <div className="overflow-hidden lg:px-40 py-10">
            {/* Title */}
            <h2 className="text-3xl lg:text-5xl text-start font-semibold py-4">{item.nama}</h2>

            {/* Author and Date */}
            <div className="text-gray-600 text-sm py-4">
              {item.penulis} - {formatDateToDDMMYYYY(item.created_at)}
            </div>

            {/* Image */}
            <Image
              width={1000}
              height={1000}
              src={item.path_image}
              alt="News"
              className="w-full object-cover"
            />

            {/* Content */}
            <div className="text-gray-600 py-2 text-justify pt-10">
              <div
                className="rich-text-content whitespace-pre-wrap"
                dangerouslySetInnerHTML={{ __html: item.konten }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
