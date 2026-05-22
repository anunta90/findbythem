import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/modules/iam/repo";
import { getContactById } from "@/modules/contacts/repo";
import { ContactForm } from "@/modules/contacts/components/contact-form";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Contact · findthem" };

export default async function ContactDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const { id } = await params;
  const contact = await getContactById(id);
  if (!contact) redirect("/contacts");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {contact.first_name} {contact.last_name}
          </h1>
          {contact.company_name && (
            <p className="text-sm text-muted-foreground">{contact.company_name}</p>
          )}
        </div>
        <Link href="/contacts">
          <Button variant="outline">Back to Contacts</Button>
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {contact.job_title && (
          <div className="rounded-md border p-4">
            <p className="text-xs font-medium text-muted-foreground">Job Title</p>
            <p className="mt-1">{contact.job_title}</p>
          </div>
        )}
        {contact.email && (
          <div className="rounded-md border p-4">
            <p className="text-xs font-medium text-muted-foreground">Email</p>
            <p className="mt-1">
              <a href={`mailto:${contact.email}`} className="text-blue-600 hover:underline">
                {contact.email}
              </a>
            </p>
          </div>
        )}
        {contact.phone_number && (
          <div className="rounded-md border p-4">
            <p className="text-xs font-medium text-muted-foreground">Phone</p>
            <p className="mt-1">
              <a href={`tel:${contact.phone_number}`} className="text-blue-600 hover:underline">
                {contact.phone_number}
              </a>
            </p>
          </div>
        )}
      </div>

      <div className="border-t pt-6">
        <h2 className="text-lg font-semibold mb-4">Edit Contact</h2>
        <ContactForm initialContact={contact} />
      </div>
    </div>
  );
}
