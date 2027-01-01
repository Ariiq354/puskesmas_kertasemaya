import { z } from "zod";

export const registerSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, "Username must contain at least 3 characters")
      .max(30, "Username must be at most 30 characters")
      .regex(
        /^[a-zA-Z0-9_.]+$/,
        "Username can only contain letters, numbers, underscores, and dots",
      ),
    email: z.email("Invalid email address"),
    password: z
      .string()
      .min(6, "Password must contain at least 6 characters")
      .max(100, "Password max character reached"),
    confirmPassword: z
      .string()
      .min(6, "Password must contain at least 6 characters")
      .max(100, "Password max character reached"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Password don't match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username must contain at least 3 characters")
    .max(30, "Username must be at most 30 characters"),
  password: z
    .string()
    .min(6, "Password must contain at least 6 characters")
    .max(100, "Password max character reached"),
});
