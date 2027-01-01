import {
  boolean,
  index,
  integer,
  snakeCase,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const user = snakeCase.table("user", {
  id: integer().generatedByDefaultAsIdentity().primaryKey(),
  name: text().notNull(),
  email: text().notNull().unique(),
  emailVerified: boolean().default(false).notNull(),
  image: text(),
  createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp({ withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
  username: text().unique(),
  displayUsername: text(),
  role: text().default("user"),
  banned: boolean().default(false),
  banReason: text(),
  banExpires: timestamp({ withTimezone: true }),
});

export const session = snakeCase.table(
  "session",
  {
    id: integer().generatedByDefaultAsIdentity().primaryKey(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    token: text().notNull().unique(),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp({ withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    ipAddress: text(),
    userAgent: text(),
    userId: integer()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    impersonatedBy: text(),
  },
  (table) => [index("session_user_id_idx").on(table.userId)],
);

export const account = snakeCase.table(
  "account",
  {
    id: integer().generatedByDefaultAsIdentity().primaryKey(),
    accountId: text().notNull(),
    providerId: text().notNull(),
    userId: integer()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text(),
    refreshToken: text(),
    idToken: text(),
    accessTokenExpiresAt: timestamp({ withTimezone: true }),
    refreshTokenExpiresAt: timestamp({ withTimezone: true }),
    scope: text(),
    password: text(),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp({ withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("account_user_id_idx").on(table.userId),
    uniqueIndex("account_provider_account_idx").on(table.providerId, table.accountId),
  ],
);

export const verification = snakeCase.table(
  "verification",
  {
    id: integer().generatedByDefaultAsIdentity().primaryKey(),
    identifier: text().notNull(),
    value: text().notNull(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp({ withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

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

export type User = typeof user.$inferSelect;
export type NewUser = typeof user.$inferInsert;
export type TbGaleri = typeof tbGaleri.$inferSelect;
export type NewTbGaleri = typeof tbGaleri.$inferInsert;
export type TbBerita = typeof tbBerita.$inferSelect;
export type NewTbBerita = typeof tbBerita.$inferInsert;
export type TbTestimoni = typeof tbTestimoni.$inferSelect;
export type NewTbTestimoni = typeof tbTestimoni.$inferInsert;
