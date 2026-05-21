import Link from "next/link";
import { logoutAction } from "@/modules/iam/actions";
import { Button } from "@/components/ui/button";
import type { Profile } from "@/modules/iam/schema";

function navForRole(role: Profile["role"]): { href: string; label: string }[] {
  switch (role) {
    case "individual":
      return [
        { href: "/dashboard", label: "Dashboard" },
        { href: "/contacts", label: "Contacts" },
        { href: "/companies", label: "Companies" },
        { href: "/chat", label: "Chat" },
        { href: "/agenda", label: "Agenda" },
        { href: "/events", label: "Events" },
        { href: "/templates", label: "Templates" },
        { href: "/analytics", label: "Analytics" },
      ];
    case "startup":
      return [
        { href: "/dashboard", label: "Dashboard" },
        { href: "/projects", label: "Projects" },
        { href: "/pitch-prep", label: "Pitch prep" },
        { href: "/funding", label: "Funding" },
      ];
    case "investor":
      return [
        { href: "/dashboard", label: "Dashboard" },
        { href: "/discovery", label: "Discovery" },
        { href: "/portfolio", label: "Portfolio" },
        { href: "/interaction-hub", label: "Interactions" },
      ];
    case "admin":
      return [
        { href: "/admin", label: "Admin" },
        { href: "/admin/approvals", label: "Approvals" },
        { href: "/admin/users", label: "Users" },
        { href: "/admin/audit-log", label: "Audit log" },
      ];
  }
}

export function AppShell({ profile, children }: { profile: Profile; children: React.ReactNode }) {
  // While pending, render only the holding page — children handle their own
  // layout (no sidebar to avoid surfacing routes the user can't access).
  if (profile.status === "pending_approval") {
    return (
      <div className="flex min-h-screen flex-col">
        <header className="border-b">
          <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4">
            <Link href="/" className="text-lg font-semibold">
              findthem
            </Link>
            <form action={logoutAction}>
              <Button type="submit" variant="ghost" size="sm">
                Sign out
              </Button>
            </form>
          </div>
        </header>
        <main className="flex flex-1 items-center justify-center p-6">{children}</main>
      </div>
    );
  }

  const nav = navForRole(profile.role);

  return (
    <div className="flex min-h-screen">
      <aside className="w-56 border-r bg-sidebar text-sidebar-foreground">
        <div className="flex h-14 items-center border-b px-4">
          <Link href="/" className="text-lg font-semibold">
            findthem
          </Link>
        </div>
        <nav className="flex flex-col gap-1 p-2">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="flex flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b px-6">
          <span className="text-sm text-muted-foreground">
            {profile.display_name ?? "Welcome"} · <span className="capitalize">{profile.role}</span>
          </span>
          <form action={logoutAction}>
            <Button type="submit" variant="ghost" size="sm">
              Sign out
            </Button>
          </form>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
