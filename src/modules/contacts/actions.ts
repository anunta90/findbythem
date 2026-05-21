"use server";

import { revalidatePath } from "next/cache";
import { createContact, updateContact, deleteContact, bulkImportContacts } from "./repo";
import { contactFormSchema, companyFormSchema, type ContactFormValues, type CompanyFormValues } from "./schema";
import { createCompany, updateCompany, deleteCompany } from "./repo";

export async function createContactAction(input: ContactFormValues) {
  const parsed = contactFormSchema.parse(input);

  const expertise = parsed.expertise
    ? parsed.expertise.split(",").map((e) => e.trim()).filter(Boolean)
    : undefined;

  const tags = parsed.tags
    ? parsed.tags.split(",").map((t) => t.trim()).filter(Boolean)
    : undefined;

  const contact = await createContact({
    company_id: undefined,
    company_name: parsed.company_name,
    first_name: parsed.first_name,
    last_name: parsed.last_name,
    email: parsed.email || null,
    phone_number: parsed.phone_number || null,
    job_title: parsed.job_title || null,
    gender: parsed.gender || null,
    birthday: parsed.birthday?.toISOString().split("T")[0] || null,
    bio: parsed.bio || null,
    industry: parsed.industry || null,
    expertise,
    location: parsed.location || null,
    linkedin_url: parsed.linkedin_url || null,
    website: parsed.website || null,
    twitter_url: parsed.twitter_url || null,
    github_url: parsed.github_url || null,
    portfolio_url: parsed.portfolio_url || null,
    tags,
    priority: parsed.priority ?? 0,
    source: undefined,
    imported_at: null,
  });

  revalidatePath("/contacts");
  return contact;
}

export async function updateContactAction(id: string, input: ContactFormValues) {
  const parsed = contactFormSchema.parse(input);

  const expertise = parsed.expertise
    ? parsed.expertise.split(",").map((e) => e.trim()).filter(Boolean)
    : undefined;

  const tags = parsed.tags
    ? parsed.tags.split(",").map((t) => t.trim()).filter(Boolean)
    : undefined;

  const contact = await updateContact(id, {
    company_name: parsed.company_name || null,
    first_name: parsed.first_name,
    last_name: parsed.last_name,
    email: parsed.email || null,
    phone_number: parsed.phone_number || null,
    job_title: parsed.job_title || null,
    gender: parsed.gender || null,
    birthday: parsed.birthday?.toISOString().split("T")[0] || null,
    bio: parsed.bio || null,
    industry: parsed.industry || null,
    expertise,
    location: parsed.location || null,
    linkedin_url: parsed.linkedin_url || null,
    website: parsed.website || null,
    twitter_url: parsed.twitter_url || null,
    github_url: parsed.github_url || null,
    portfolio_url: parsed.portfolio_url || null,
    tags,
    priority: parsed.priority ?? 0,
  });

  revalidatePath("/contacts");
  revalidatePath(`/contacts/${id}`);
  return contact;
}

export async function deleteContactAction(id: string) {
  await deleteContact(id);
  revalidatePath("/contacts");
}

export async function bulkImportContactsAction(
  contacts: Array<Omit<ContactFormValues, "id">>
) {
  const parsed = contacts.map((c) => contactFormSchema.omit({ id: true }).parse(c));

  const formattedContacts = parsed.map((c) => ({
    company_id: undefined,
    company_name: c.company_name || null,
    first_name: c.first_name,
    last_name: c.last_name,
    email: c.email || null,
    phone_number: c.phone_number || null,
    job_title: c.job_title || null,
    gender: c.gender || null,
    birthday: c.birthday?.toISOString().split("T")[0] || null,
    bio: c.bio || null,
    industry: c.industry || null,
    expertise: c.expertise
      ? c.expertise.split(",").map((e) => e.trim()).filter(Boolean)
      : undefined,
    location: c.location || null,
    linkedin_url: c.linkedin_url || null,
    website: c.website || null,
    twitter_url: c.twitter_url || null,
    github_url: c.github_url || null,
    portfolio_url: c.portfolio_url || null,
    tags: c.tags
      ? c.tags.split(",").map((t) => t.trim()).filter(Boolean)
      : undefined,
    priority: c.priority ?? 0,
    source: "csv_import",
    imported_at: new Date().toISOString(),
  }));

  const results = await bulkImportContacts(formattedContacts);
  revalidatePath("/contacts");
  return results;
}

export async function createCompanyAction(input: CompanyFormValues) {
  const parsed = companyFormSchema.parse(input);
  const company = await createCompany({
    name: parsed.name,
    type: parsed.type || null,
    industry: parsed.industry || null,
    website: parsed.website || null,
    bio: parsed.bio || null,
  });

  revalidatePath("/companies");
  return company;
}

export async function updateCompanyAction(id: string, input: CompanyFormValues) {
  const parsed = companyFormSchema.parse(input);
  const company = await updateCompany(id, {
    name: parsed.name,
    type: parsed.type || null,
    industry: parsed.industry || null,
    website: parsed.website || null,
    bio: parsed.bio || null,
  });

  revalidatePath("/companies");
  revalidatePath(`/companies/${id}`);
  return company;
}

export async function deleteCompanyAction(id: string) {
  await deleteCompany(id);
  revalidatePath("/companies");
}
