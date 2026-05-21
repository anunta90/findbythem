import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { profileSchema, type Profile, type UserRole } from "./schema";

/**
 * Reads the current user's profile via the per-request server client. RLS
 * ensures the row is only returned if the JWT matches `profiles.id`.
 * Returns `null` when no session or when the row hasn't been created yet.
 */
export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (error || !data) return null;

  const parsed = profileSchema.safeParse(data);
  return parsed.success ? parsed.data : null;
}

export type ApprovalRequest = {
  id: string;
  user_id: string;
  requested_role: UserRole;
  status: "pending" | "approved" | "rejected";
  reviewed_by: string | null;
  reviewed_at: string | null;
  notes: string | null;
  created_at: string;
  profile: { display_name: string | null; role: UserRole; status: Profile["status"] } | null;
};

/** Admin-only — bypasses RLS via service role to read all pending requests. */
export async function listPendingApprovals(): Promise<ApprovalRequest[]> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("approval_requests")
    .select("*, profile:profiles(display_name, role, status)")
    .eq("status", "pending")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Failed to load approval requests: ${error.message}`);
  return (data ?? []) as ApprovalRequest[];
}

/** Marks profile.status = 'active' and the matching approval_request as approved. */
export async function approveUser(args: { userId: string; reviewerId: string; notes?: string }): Promise<void> {
  const admin = createAdminClient();
  const now = new Date().toISOString();

  const { error: profileError } = await admin
    .from("profiles")
    .update({ status: "active" })
    .eq("id", args.userId);
  if (profileError) throw new Error(`Profile update failed: ${profileError.message}`);

  const { error: approvalError } = await admin
    .from("approval_requests")
    .update({
      status: "approved",
      reviewed_by: args.reviewerId,
      reviewed_at: now,
      notes: args.notes ?? null,
    })
    .eq("user_id", args.userId)
    .eq("status", "pending");
  if (approvalError) throw new Error(`Approval update failed: ${approvalError.message}`);
}

export async function rejectUser(args: { userId: string; reviewerId: string; notes?: string }): Promise<void> {
  const admin = createAdminClient();
  const now = new Date().toISOString();

  const { error: profileError } = await admin
    .from("profiles")
    .update({ status: "rejected" })
    .eq("id", args.userId);
  if (profileError) throw new Error(`Profile update failed: ${profileError.message}`);

  const { error: approvalError } = await admin
    .from("approval_requests")
    .update({
      status: "rejected",
      reviewed_by: args.reviewerId,
      reviewed_at: now,
      notes: args.notes ?? null,
    })
    .eq("user_id", args.userId)
    .eq("status", "pending");
  if (approvalError) throw new Error(`Approval update failed: ${approvalError.message}`);
}
