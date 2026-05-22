import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/modules/iam/repo";
import { getCurrentUserContacts } from "@/modules/contacts/repo";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Contacts · findthem" };

export default async function ContactsPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const contacts = await getCurrentUserContacts();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Contacts</h1>
          <p className="text-sm text-muted-foreground">
            Manage your professional network and keep track of connections.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/contacts/import">
            <Button variant="outline">Import CSV</Button>
          </Link>
          <Link href="/contacts/new">
            <Button>+ New Contact</Button>
          </Link>
        </div>
      </div>

      {contacts.length === 0 ? (
        <div className="rounded-md border border-dashed p-8 text-center">
          <p className="text-sm text-muted-foreground">No contacts yet.</p>
          <div className="mt-4 flex justify-center gap-2">
            <Link href="/contacts/new">
              <Button variant="outline">Create your first contact</Button>
            </Link>
            <Link href="/contacts/import">
              <Button variant="outline">Import CSV</Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-md border">
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="px-4 py-2 text-left font-medium">Name</th>
                <th className="px-4 py-2 text-left font-medium">Company</th>
                <th className="px-4 py-2 text-left font-medium">Title</th>
                <th className="px-4 py-2 text-left font-medium">Email</th>
                <th className="px-4 py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((contact) => (
                <tr key={contact.id} className="border-t hover:bg-muted/50">
                  <td className="px-4 py-2">
                    <Link href={`/contacts/${contact.id}`} className="hover:underline">
                      {contact.first_name} {contact.last_name}
                    </Link>
                  </td>
                  <td className="px-4 py-2 text-muted-foreground">{contact.company_name || "-"}</td>
                  <td className="px-4 py-2 text-muted-foreground">{contact.job_title || "-"}</td>
                  <td className="px-4 py-2 text-muted-foreground">{contact.email || "-"}</td>
                  <td className="px-4 py-2 text-right">
                    <Link href={`/contacts/${contact.id}`}>
                      <Button variant="ghost" size="sm">
                        View
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
