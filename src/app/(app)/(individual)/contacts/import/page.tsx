import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/modules/iam/repo";
import { ImportWizard } from "@/modules/contacts/import/components/import-wizard";

export const metadata = { title: "Import Contacts · findthem" };

export default async function ImportContactsPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Import contacts from CSV</h1>
        <p className="text-sm text-muted-foreground">
          Upload a CSV, map columns to contact fields, preview, then commit. Invalid rows are skipped.
        </p>
      </div>
      <ImportWizard />
    </div>
  );
}
