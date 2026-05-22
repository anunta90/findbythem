import { createSupabaseServerClient } from "@/lib/supabase/server";
import { contactSchema, companySchema, type Contact, type Company } from "./schema";

export async function getCurrentUserCompanies(): Promise<Company[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("companies")
    .select("*")
    .order("name");

  if (error) throw error;
  return data.map((d: unknown) => companySchema.parse(d));
}

export async function getCompanyById(id: string): Promise<Company | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("companies")
    .select("*")
    .eq("id", id)
    .single();

  if (error && error.code === "PGRST116") return null;
  if (error) throw error;
  return companySchema.parse(data);
}

export async function createCompany(
  input: Omit<Company, "id" | "user_id" | "created_at" | "updated_at">
): Promise<Company> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("companies")
    .insert([input])
    .select()
    .single();

  if (error) throw error;
  return companySchema.parse(data);
}

export async function updateCompany(
  id: string,
  input: Partial<Omit<Company, "id" | "user_id" | "created_at" | "updated_at">>
): Promise<Company> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("companies")
    .update(input)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return companySchema.parse(data);
}

export async function deleteCompany(id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("companies").delete().eq("id", id);
  if (error) throw error;
}

export async function getCurrentUserContacts(): Promise<Contact[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("contacts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data.map((d: unknown) => contactSchema.parse(d));
}

export async function getContactById(id: string): Promise<Contact | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("contacts")
    .select("*")
    .eq("id", id)
    .single();

  if (error && error.code === "PGRST116") return null;
  if (error) throw error;
  return contactSchema.parse(data);
}

export async function searchContacts(query: string): Promise<Contact[]> {
  const supabase = await createSupabaseServerClient();
  const trimmed = query.trim();

  if (!trimmed) return getCurrentUserContacts();

  const { data, error } = await supabase
    .from("contacts")
    .select("*")
    .or(
      `first_name.ilike.%${trimmed}%,last_name.ilike.%${trimmed}%,email.ilike.%${trimmed}%,company_name.ilike.%${trimmed}%,job_title.ilike.%${trimmed}%`
    )
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data.map((d: unknown) => contactSchema.parse(d));
}

export async function createContact(
  input: Omit<Contact, "id" | "user_id" | "created_at" | "updated_at">
): Promise<Contact> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("contacts")
    .insert([input])
    .select()
    .single();

  if (error) throw error;
  return contactSchema.parse(data);
}

export async function updateContact(
  id: string,
  input: Partial<Omit<Contact, "id" | "user_id" | "created_at" | "updated_at">>
): Promise<Contact> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("contacts")
    .update(input)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return contactSchema.parse(data);
}

export async function deleteContact(id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("contacts").delete().eq("id", id);
  if (error) throw error;
}

export async function bulkImportContacts(
  contacts: Array<Omit<Contact, "id" | "user_id" | "created_at" | "updated_at">>
): Promise<Contact[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("contacts")
    .insert(contacts)
    .select();

  if (error) throw error;
  return data.map((d: unknown) => contactSchema.parse(d));
}
