import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/modules/iam/repo";
import { ContactForm } from "@/modules/contacts/components/contact-form";

export const metadata = { title: "New Contact · findthem" };

export default async function NewContactPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">New Contact</h1>
        <p className="text-sm text-muted-foreground">
          Add a new person to your professional network.
        </p>
      </div>
      <ContactForm />
    </div>
  );
}
