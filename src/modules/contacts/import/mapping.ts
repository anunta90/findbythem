export const CANONICAL_FIELDS = [
  "first_name",
  "last_name",
  "email",
  "phone_number",
  "company_name",
  "job_title",
  "gender",
  "birthday",
  "bio",
  "industry",
  "expertise",
  "location",
  "linkedin_url",
  "website",
  "twitter_url",
  "github_url",
  "portfolio_url",
  "tags",
  "priority",
] as const;

export type CanonicalField = (typeof CANONICAL_FIELDS)[number];

export const REQUIRED_FIELDS: CanonicalField[] = ["first_name", "last_name"];

export const FIELD_LABELS: Record<CanonicalField, string> = {
  first_name: "First name",
  last_name: "Last name",
  email: "Email",
  phone_number: "Phone",
  company_name: "Company",
  job_title: "Job title",
  gender: "Gender",
  birthday: "Birthday",
  bio: "Bio",
  industry: "Industry",
  expertise: "Expertise (comma-separated)",
  location: "Location",
  linkedin_url: "LinkedIn URL",
  website: "Website",
  twitter_url: "Twitter / X URL",
  github_url: "GitHub URL",
  portfolio_url: "Portfolio URL",
  tags: "Tags (comma-separated)",
  priority: "Priority (0-5)",
};

const SYNONYMS: Record<CanonicalField, string[]> = {
  first_name: ["firstname", "first", "givenname", "fname", "forename"],
  last_name: ["lastname", "last", "surname", "familyname", "lname"],
  email: ["email", "emailaddress", "mail", "e-mail", "primaryemail"],
  phone_number: ["phone", "phonenumber", "tel", "telephone", "mobile", "cell", "cellphone"],
  company_name: ["company", "companyname", "organization", "organisation", "employer", "org"],
  job_title: ["title", "jobtitle", "role", "position", "occupation"],
  gender: ["gender", "sex"],
  birthday: ["birthday", "birthdate", "dob", "dateofbirth"],
  bio: ["bio", "about", "notes", "description"],
  industry: ["industry", "sector", "vertical"],
  expertise: ["expertise", "skills", "specialties", "specialization"],
  location: ["location", "city", "address", "country"],
  linkedin_url: ["linkedin", "linkedinurl", "linkedinprofile"],
  website: ["website", "url", "homepage", "site", "webpage"],
  twitter_url: ["twitter", "twitterurl", "twitterhandle", "x", "xurl"],
  github_url: ["github", "githuburl", "githubprofile"],
  portfolio_url: ["portfolio", "portfoliourl"],
  tags: ["tags", "labels", "categories"],
  priority: ["priority", "rank", "score"],
};

function normalize(header: string): string {
  return header.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export type Mapping = Partial<Record<CanonicalField, string>>;

export function autoMap(headers: string[]): Mapping {
  const mapping: Mapping = {};
  const normalized = headers.map((h) => ({ raw: h, norm: normalize(h) }));
  const taken = new Set<string>();

  for (const field of CANONICAL_FIELDS) {
    const synonyms = SYNONYMS[field];
    const match = normalized.find(
      (h) => !taken.has(h.raw) && synonyms.some((s) => h.norm === s || h.norm === normalize(field)),
    );
    if (match) {
      mapping[field] = match.raw;
      taken.add(match.raw);
    }
  }

  return mapping;
}
