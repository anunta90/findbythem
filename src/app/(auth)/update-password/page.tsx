import { UpdatePasswordForm } from "./update-password-form";

export const metadata = { title: "Update password · findthem" };

export default function UpdatePasswordPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Choose a new password</h1>
        <p className="text-sm text-muted-foreground">Pick a strong password with at least 8 characters.</p>
      </div>
      <UpdatePasswordForm />
    </div>
  );
}
