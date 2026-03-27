import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string()
    .min(3, "length of name is too small")
    .max(100, "length of name is too big"),

  email: z
    .string()
    .email("invalid email"),

  password: z
    .string()
    .min(7, "password is too small")
    .max(100, "password is too long")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/,
      "Password must contain uppercase, lowercase, number, and special character"
    ),
});

export const loginSchema = z.object({
  email: z
    .string()
    .email("invalid email"),

  password: z
    .string()
    .min(1, "password is required"),
});