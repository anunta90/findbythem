import { z } from "zod";

export const userRoleSchema = z.enum(["individual", "startup", "investor", "admin"]);
export type UserRole = z.infer<typeof userRoleSchema>;

export const userStatusSchema = z.enum(["active", "pending_approval", "rejected", "suspended"]);
export type UserStatus = z.infer<typeof userStatusSchema>;

export const profileSchema = z.object({
  id: z.string().uuid(),
  role: userRoleSchema,
  status: userStatusSchema,
  display_name: z.string().nullable(),
  avatar_url: z.string().nullable(),
  timezone: z.string(),
  metadata: z.record(z.unknown()),
  created_at: z.string(),
  updated_at: z.string(),
});
export type Profile = z.infer<typeof profileSchema>;

export const signupInputSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  display_name: z.string().min(1, "Display name is required").max(80),
  role: userRoleSchema.exclude(["admin"]),
});
export type SignupInput = z.infer<typeof signupInputSchema>;

export const loginInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required"),
});
export type LoginInput = z.infer<typeof loginInputSchema>;

export const resetPasswordInputSchema = z.object({
  email: z.string().email(),
});

export const updatePasswordInputSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
});
