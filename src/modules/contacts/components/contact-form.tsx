"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { contactFormSchema, type ContactFormValues, type Contact } from "@/modules/contacts/schema";
import { createContactAction, updateContactAction } from "@/modules/contacts/actions";

export function ContactForm({ initialContact }: { initialContact?: Contact }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: initialContact
      ? {
          id: initialContact.id,
          first_name: initialContact.first_name || "",
          last_name: initialContact.last_name || "",
          email: initialContact.email || "",
          phone_number: initialContact.phone_number || "",
          company_name: initialContact.company_name || "",
          job_title: initialContact.job_title || "",
          bio: initialContact.bio || "",
          industry: initialContact.industry || "",
          expertise: initialContact.expertise?.join(", ") || "",
          location: initialContact.location || "",
          linkedin_url: initialContact.linkedin_url || "",
          website: initialContact.website || "",
          twitter_url: initialContact.twitter_url || "",
          github_url: initialContact.github_url || "",
          portfolio_url: initialContact.portfolio_url || "",
          tags: initialContact.tags?.join(", ") || "",
          priority: initialContact.priority || 0,
        }
      : {},
  });

  function onSubmit(data: ContactFormValues) {
    startTransition(async () => {
      try {
        if (initialContact) {
          await updateContactAction(initialContact.id, data);
        } else {
          await createContactAction(data);
        }
        router.push("/contacts");
      } catch (e) {
        console.error(e);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-2xl">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="first_name">First Name *</Label>
          <Input {...register("first_name")} placeholder="John" />
          {errors.first_name && <p className="text-xs text-destructive mt-1">{errors.first_name.message}</p>}
        </div>
        <div>
          <Label htmlFor="last_name">Last Name *</Label>
          <Input {...register("last_name")} placeholder="Doe" />
          {errors.last_name && <p className="text-xs text-destructive mt-1">{errors.last_name.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input {...register("email")} type="email" placeholder="john@example.com" />
          {errors.email && <p className="text-xs text-destructive mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <Label htmlFor="phone_number">Phone</Label>
          <Input {...register("phone_number")} type="tel" placeholder="+1 (555) 000-0000" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="company_name">Company</Label>
          <Input {...register("company_name")} placeholder="Acme Inc." />
        </div>
        <div>
          <Label htmlFor="job_title">Title</Label>
          <Input {...register("job_title")} placeholder="CEO" />
        </div>
      </div>

      <div>
        <Label htmlFor="industry">Industry</Label>
        <Input {...register("industry")} placeholder="Technology" />
      </div>

      <div>
        <Label htmlFor="expertise">Expertise (comma-separated)</Label>
        <Input {...register("expertise")} placeholder="React, TypeScript, Node.js" />
      </div>

      <div>
        <Label htmlFor="tags">Tags (comma-separated)</Label>
        <Input {...register("tags")} placeholder="founder, investor, mentor" />
      </div>

      <div>
        <Label htmlFor="location">Location</Label>
        <Input {...register("location")} placeholder="San Francisco, CA" />
      </div>

      <div>
        <Label htmlFor="bio">Bio</Label>
        <Input {...register("bio")} placeholder="Brief professional summary" />
      </div>

      <div>
        <Label htmlFor="priority">Priority (0-5)</Label>
        <Input {...register("priority", { valueAsNumber: true })} type="number" min="0" max="5" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="linkedin_url">LinkedIn</Label>
          <Input {...register("linkedin_url")} type="url" placeholder="https://linkedin.com/in/..." />
        </div>
        <div>
          <Label htmlFor="website">Website</Label>
          <Input {...register("website")} type="url" placeholder="https://..." />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="twitter_url">Twitter</Label>
          <Input {...register("twitter_url")} type="url" placeholder="https://twitter.com/..." />
        </div>
        <div>
          <Label htmlFor="github_url">GitHub</Label>
          <Input {...register("github_url")} type="url" placeholder="https://github.com/..." />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="portfolio_url">Portfolio</Label>
          <Input {...register("portfolio_url")} type="url" placeholder="https://portfolio.com" />
        </div>
      </div>

      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving..." : initialContact ? "Update Contact" : "Create Contact"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
