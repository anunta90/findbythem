import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/modules/iam/repo";

export const metadata = { title: "Pending approval · findthem" };

export default async function PendingApprovalPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.status !== "pending_approval") redirect("/dashboard");

  return (
    <div className="max-w-md space-y-4 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Account pending review</h1>
      <p className="text-sm text-muted-foreground">
        Investor accounts require admin approval before access to discovery and portfolio features is granted.
        We&apos;ll email you as soon as you&apos;re cleared.
      </p>
      <p className="text-xs text-muted-foreground">
        Signed in as <span className="font-medium">{profile.display_name ?? "you"}</span> ·{" "}
        <span className="capitalize">{profile.role}</span>
      </p>
    </div>
  );
}
