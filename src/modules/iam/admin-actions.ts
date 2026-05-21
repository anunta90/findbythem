"use server";

import { revalidatePath } from "next/cache";
import { getCurrentProfile } from "./repo";
import { approveUser as approveUserRepo, rejectUser as rejectUserRepo } from "./repo";

async function requireAdmin(): Promise<string> {
  const profile = await getCurrentProfile();
  if (!profile) throw new Error("Not authenticated");
  if (profile.role !== "admin") throw new Error("Admin access required");
  return profile.id;
}

export async function approveUserAction(args: { userId: string; notes?: string }): Promise<{ ok: true }> {
  const reviewerId = await requireAdmin();
  await approveUserRepo({ userId: args.userId, reviewerId, notes: args.notes });
  revalidatePath("/admin/approvals");
  return { ok: true };
}

export async function rejectUserAction(args: { userId: string; notes?: string }): Promise<{ ok: true }> {
  const reviewerId = await requireAdmin();
  await rejectUserRepo({ userId: args.userId, reviewerId, notes: args.notes });
  revalidatePath("/admin/approvals");
  return { ok: true };
}
