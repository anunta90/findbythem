import { z } from "zod";

export const UserRole = z.enum(["individual", "startup", "investor", "admin"]);

export const companySchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  name: z.string().min(1, "Company name is required"),
  type: z.string().optional().nullable(),
  industry: z.string().optional().nullable(),
  website: z.string().url().optional().nullable(),
  bio: z.string().optional().nullable(),
  created_at: z.string().datetime({ offset: true }),
  updated_at: z.string().datetime({ offset: true }),
});

export type Company = z.infer<typeof companySchema>;

export const contactSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  company_id: z.string().uuid().optional().nullable(),
  company_name: z.string().optional().nullable(),
  first_name: z.string().optional().nullable(),
  last_name: z.string().optional().nullable(),
  email: z.string().email().optional().nullable(),
  phone_number: z.string().optional().nullable(),
  job_title: z.string().optional().nullable(),
  gender: z.string().optional().nullable(),
  birthday: z.string().optional().nullable(),
  bio: z.string().optional().nullable(),
  industry: z.string().optional().nullable(),
  expertise: z.array(z.string()).optional().nullable(),
  location: z.string().optional().nullable(),
  linkedin_url: z.string().url().or(z.literal("")).optional().nullable(),
  website: z.string().url().or(z.literal("")).optional().nullable(),
  twitter_url: z.string().url().or(z.literal("")).optional().nullable(),
  github_url: z.string().url().or(z.literal("")).optional().nullable(),
  portfolio_url: z.string().url().or(z.literal("")).optional().nullable(),
  tags: z.array(z.string()).optional().nullable(),
  priority: z.number().min(0).max(5).optional().nullable(),
  source: z.string().optional().nullable(),
  created_at: z.string().datetime({ offset: true }),
  updated_at: z.string().datetime({ offset: true }),
  imported_at: z.string().datetime({ offset: true }).optional().nullable(),
});

export type Contact = z.infer<typeof contactSchema>;

export const contactFormSchema = z.object({
  id: z.string().uuid().optional(),
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone_number: z.string().optional(),
  company_name: z.string().optional(),
  job_title: z.string().optional(),
  gender: z.string().optional(),
  birthday: z.date().optional(),
  bio: z.string().optional(),
  industry: z.string().optional(),
  expertise: z.string().optional(), // comma-separated
  location: z.string().optional(),
  linkedin_url: z.string().url().optional().or(z.literal("")).nullable(),
  website: z.string().url().optional().or(z.literal("")).nullable(),
  twitter_url: z.string().url().optional().or(z.literal("")).nullable(),
  github_url: z.string().url().optional().or(z.literal("")).nullable(),
  portfolio_url: z.string().url().optional().or(z.literal("")).nullable(),
  tags: z.string().optional(), // comma-separated
  priority: z.number().min(0).max(5).optional(),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

export const companyFormSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(1, "Company name is required"),
  type: z.string().optional(),
  industry: z.string().optional(),
  website: z.string().url().optional().or(z.literal("")).nullable(),
  bio: z.string().optional(),
});

export type CompanyFormValues = z.infer<typeof companyFormSchema>;
