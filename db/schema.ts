import { cockroachTable, int4, string, timestamp } from "drizzle-orm/cockroach-core";

export const tbUser = cockroachTable("tb_user", {
  id_user: int4("id_user").primaryKey().generatedByDefaultAsIdentity(),
  username: string("username", { length: 255 }).notNull().unique(),
  email: string("email").notNull(),
  password: string("password").notNull(),
  role: string("role").notNull().default("0"),
  created_at: timestamp("created_at").notNull().defaultNow(),
  updated_at: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const tbGaleri = cockroachTable("tb_galeri", {
  id_galeri: int4("id_galeri").primaryKey().generatedByDefaultAsIdentity(),
  nama: string("nama").notNull(),
  jenis: string("jenis").notNull(),
  path: string("path").notNull(),
  konten: string("konten").notNull(),
  created_at: timestamp("created_at").notNull().defaultNow(),
  updated_at: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const tbBerita = cockroachTable("tb_berita", {
  id_berita: int4("id_berita").primaryKey().generatedByDefaultAsIdentity(),
  nama: string("nama").notNull(),
  path_image: string("path_image").notNull(),
  penulis: string("penulis").notNull(),
  deskripsi: string("deskripsi").notNull(),
  konten: string("konten").notNull(),
  jenis: string("jenis").notNull().default("berita"),
  created_at: timestamp("created_at").notNull().defaultNow(),
  updated_at: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const tbTestimoni = cockroachTable("tb_testimoni", {
  id_testimoni: int4("id_testimoni").primaryKey().generatedByDefaultAsIdentity(),
  nama: string("nama").notNull(),
  message: string("message").notNull(),
  path_image: string("path_image").notNull(),
  created_at: timestamp("created_at").notNull().defaultNow(),
  updated_at: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type TbUser = typeof tbUser.$inferSelect;
export type NewTbUser = typeof tbUser.$inferInsert;
export type TbGaleri = typeof tbGaleri.$inferSelect;
export type NewTbGaleri = typeof tbGaleri.$inferInsert;
export type TbBerita = typeof tbBerita.$inferSelect;
export type NewTbBerita = typeof tbBerita.$inferInsert;
export type TbTestimoni = typeof tbTestimoni.$inferSelect;
export type NewTbTestimoni = typeof tbTestimoni.$inferInsert;
