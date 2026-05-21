"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { publicEnv } from "@/lib/config/env";
import {
  loginInputSchema,
  signupInputSchema,
  resetPasswordInputSchema,
  updatePasswordInputSchema,
  type LoginInput,
  type SignupInput,
} from "./schema";

type ActionResult = { error: string } | { ok: true };

export async function loginAction(input: LoginInput): Promise<ActionResult> {
  const parsed = loginInputSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: error.message };

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signupAction(input: SignupInput): Promise<ActionResult> {
  const parsed = signupInputSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  const { email, password, display_name, role } = parsed.data;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${publicEnv.NEXT_PUBLIC_APP_URL}/auth/callback` },
  });
  if (error) return { error: error.message };
  if (!data.user) return { error: "Signup failed — no user returned" };

  // Insert profile row with status gated on role. Use the admin client so RLS
  // doesn't block — the user may not have a confirmed session yet.
  const admin = createAdminClient();
  const status = role === "investor" ? "pending_approval" : "active";

  const { error: profileError } = await admin.from("profiles").insert({
    id: data.user.id,
    role,
    status,
    display_name,
  });
  if (profileError) return { error: `Profile creation failed: ${profileError.message}` };

  if (role === "investor") {
    await admin.from("approval_requests").insert({
      user_id: data.user.id,
      requested_role: "investor",
    });
  }

  revalidatePath("/", "layout");
  // If email confirmation is required, redirect to login with a notice.
  // Otherwise redirect to the role-appropriate dashboard.
  redirect(status === "pending_approval" ? "/pending-approval" : "/dashboard");
}

export async function logoutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

export async function resetPasswordAction(input: { email: string }): Promise<ActionResult> {
  const parsed = resetPasswordInputSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${publicEnv.NEXT_PUBLIC_APP_URL}/update-password`,
  });
  if (error) return { error: error.message };
  return { ok: true };
}

export async function updatePasswordAction(input: { password: string }): Promise<ActionResult> {
  const parsed = updatePasswordInputSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: error.message };

  revalidatePath("/", "layout");
  redirect("/dashboard");
}
