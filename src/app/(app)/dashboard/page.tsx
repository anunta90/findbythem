import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getCurrentProfile } from "@/modules/iam/repo";

export const metadata = { title: "Dashboard · findthem" };

export default async function DashboardPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  // Route role-specific dashboards as they're built. For now everyone lands
  // on a placeholder so M2 verification can pass.
  if (profile.role === "admin") redirect("/admin/approvals");

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">
          Welcome, {profile.display_name ?? "friend"}
        </h1>
        <p className="text-sm text-muted-foreground">
          You&apos;re signed in as <span className="capitalize">{profile.role}</span>. Use the sidebar to
          navigate.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href="/contacts">
          <Button variant="outline">View contacts</Button>
        </Link>
        <Link href="/contacts/new">
          <Button variant="outline">+ New contact</Button>
        </Link>
        <Link href="/contacts/import">
          <Button variant="outline">Import CSV</Button>
        </Link>
      </div>
    </div>
  );
}
