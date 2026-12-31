import { z } from "zod";

export const registerSchema = z
  .object({
    username: z
      .string()
      .min(3, "Username must contain at least 3 character")
      .max(255, "Username max character reached"),
    email: z.email("Invalid email address"),
    password: z
      .string()
      .min(6, "Password must contain at least 6 character")
      .max(100, "Password max character reached"),
    confirmPassword: z
      .string()
      .min(6, "Password must contain at least 6 character")
      .max(100, "Password max character reached"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Password don't match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  username: z
    .string()
    .min(3, "Username must contain at least 3 character")
    .max(255, "Username max character reached"),
  password: z
    .string()
    .min(6, "Password must contain at least 6 character")
    .max(100, "Password max character reached"),
});
