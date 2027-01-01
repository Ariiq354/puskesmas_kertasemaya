import { integer, snakeCase, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const tbUser = snakeCase.table("tb_user", {
  idUser: integer().generatedByDefaultAsIdentity().primaryKey(),
  username: varchar({ length: 255 }).notNull().unique(),
  email: text().notNull(),
  password: text().notNull(),
  role: text().notNull().default("0"),
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp()
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const tbGaleri = snakeCase.table("tb_galeri", {
  idGaleri: integer().generatedByDefaultAsIdentity().primaryKey(),
  nama: text().notNull(),
  jenis: text().notNull(),
  path: text().notNull(),
  konten: text().notNull(),
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp()
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const tbBerita = snakeCase.table("tb_berita", {
  idBerita: integer().generatedByDefaultAsIdentity().primaryKey(),
  nama: text().notNull(),
  pathImage: text().notNull(),
  penulis: text().notNull(),
  deskripsi: text().notNull(),
  konten: text().notNull(),
  jenis: text().notNull().default("berita"),
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp()
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const tbTestimoni = snakeCase.table("tb_testimoni", {
  idTestimoni: integer().generatedByDefaultAsIdentity().primaryKey(),
  nama: text().notNull(),
  message: text().notNull(),
  pathImage: text().notNull(),
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp()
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
