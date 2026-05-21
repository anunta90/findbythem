import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in · findthem" };

export default function LoginPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className="text-sm text-muted-foreground">Welcome back. Enter your credentials to continue.</p>
      </div>
      <LoginForm />
      <div className="flex items-center justify-between text-sm">
        <Link href="/forgot-password" className="text-primary underline-offset-4 hover:underline">
          Forgot password?
        </Link>
        <Link href="/signup" className="text-primary underline-offset-4 hover:underline">
          Create account
        </Link>
      </div>
    </div>
  );
}
