import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/modules/iam/repo";
import { Providers } from "@/app/providers";
import { AppShell } from "@/modules/iam/components/app-shell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.status === "rejected") redirect("/login?error=account_rejected");
  if (profile.status === "suspended") redirect("/login?error=account_suspended");
  // pending_approval is allowed past this guard so we can render the holding page.

  return (
    <Providers>
      <AppShell profile={profile}>{children}</AppShell>
    </Providers>
  );
}
