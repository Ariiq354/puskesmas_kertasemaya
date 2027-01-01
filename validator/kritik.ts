import { z } from "zod";

export const kritikSchema = z.object({
  username: z.string().trim().min(3, "Nama minimal 3 karakter").max(255),
  email: z.email("Alamat email tidak valid"),
  number: z.string().trim().min(10, "No. telepon minimal 10 digit").max(20),
  message: z.string().trim().min(5, "Pesan minimal 5 karakter").max(5000),
});

export type KritikInput = z.infer<typeof kritikSchema>;
