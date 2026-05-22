import { contactFormSchema, type ContactFormValues } from "../schema";
import type { CanonicalField, Mapping } from "./mapping";

export type MappedRow = Omit<ContactFormValues, "id" | "birthday"> & { birthday?: string };

export type ValidationResult =
  | { ok: true; value: Omit<ContactFormValues, "id"> }
  | { ok: false; errors: string[] };

function pick(row: Record<string, string>, mapping: Mapping, field: CanonicalField): string | undefined {
  const header = mapping[field];
  if (!header) return undefined;
  const raw = row[header];
  if (raw === undefined || raw === null) return undefined;
  const trimmed = String(raw).trim();
  return trimmed.length === 0 ? undefined : trimmed;
}

function parsePriority(raw: string | undefined): number | undefined {
  if (raw === undefined) return undefined;
  const n = Number(raw);
  if (Number.isNaN(n)) return undefined;
  return Math.max(0, Math.min(5, Math.round(n)));
}

function parseBirthday(raw: string | undefined): Date | undefined {
  if (!raw) return undefined;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

export function validateRow(row: Record<string, string>, mapping: Mapping): ValidationResult {
  const candidate: ContactFormValues = {
    first_name: pick(row, mapping, "first_name") ?? "",
    last_name: pick(row, mapping, "last_name") ?? "",
    email: pick(row, mapping, "email") ?? "",
    phone_number: pick(row, mapping, "phone_number"),
    company_name: pick(row, mapping, "company_name"),
    job_title: pick(row, mapping, "job_title"),
    gender: pick(row, mapping, "gender"),
    birthday: parseBirthday(pick(row, mapping, "birthday")),
    bio: pick(row, mapping, "bio"),
    industry: pick(row, mapping, "industry"),
    expertise: pick(row, mapping, "expertise"),
    location: pick(row, mapping, "location"),
    linkedin_url: pick(row, mapping, "linkedin_url") ?? "",
    website: pick(row, mapping, "website") ?? "",
    twitter_url: pick(row, mapping, "twitter_url") ?? "",
    github_url: pick(row, mapping, "github_url") ?? "",
    portfolio_url: pick(row, mapping, "portfolio_url") ?? "",
    tags: pick(row, mapping, "tags"),
    priority: parsePriority(pick(row, mapping, "priority")),
  };

  const parsed = contactFormSchema.omit({ id: true }).safeParse(candidate);
  if (parsed.success) return { ok: true, value: parsed.data };

  const errors = parsed.error.issues.map((i) => `${i.path.join(".") || "row"}: ${i.message}`);
  return { ok: false, errors };
}

export type RowOutcome =
  | { index: number; row: Record<string, string>; ok: true; value: Omit<ContactFormValues, "id"> }
  | { index: number; row: Record<string, string>; ok: false; errors: string[] };

export function validateRows(rows: Record<string, string>[], mapping: Mapping): RowOutcome[] {
  return rows.map((row, index) => {
    const result = validateRow(row, mapping);
    return result.ok
      ? { index, row, ok: true, value: result.value }
      : { index, row, ok: false, errors: result.errors };
  });
}
