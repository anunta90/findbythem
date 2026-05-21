import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/modules/iam/repo";

export default async function IndividualLayout({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "individual") redirect("/dashboard");
  return <>{children}</>;
}
