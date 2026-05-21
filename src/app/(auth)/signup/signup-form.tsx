"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signupAction } from "@/modules/iam/actions";
import type { SignupInput } from "@/modules/iam/schema";

const ROLE_OPTIONS: { value: SignupInput["role"]; label: string; description: string }[] = [
  { value: "individual", label: "Individual networker", description: "Personal CRM, agendas, AI research" },
  { value: "startup", label: "Startup founder", description: "Pitch prep, funding, projects" },
  { value: "investor", label: "Investor", description: "Discovery, portfolio (admin approval required)" },
];

export function SignupForm() {
  const [error, setError] = useState<string | null>(null);
  const [role, setRole] = useState<SignupInput["role"]>("individual");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await signupAction({
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
        display_name: String(formData.get("display_name") ?? ""),
        role,
      });
      if (result && "error" in result) setError(result.error);
    });
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="display_name">Display name</Label>
        <Input id="display_name" name="display_name" required disabled={isPending} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required disabled={isPending} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          disabled={isPending}
        />
      </div>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Role</legend>
        <div className="grid gap-2">
          {ROLE_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className="flex cursor-pointer items-start gap-3 rounded-md border border-input p-3 hover:bg-accent"
            >
              <input
                type="radio"
                name="role"
                value={opt.value}
                checked={role === opt.value}
                onChange={() => setRole(opt.value)}
                className="mt-1"
                disabled={isPending}
              />
              <div>
                <div className="text-sm font-medium">{opt.label}</div>
                <div className="text-xs text-muted-foreground">{opt.description}</div>
              </div>
            </label>
          ))}
        </div>
      </fieldset>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}
