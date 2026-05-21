-- M3: Contacts and Companies Tables with RLS and Search Indexes

CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT,
  industry TEXT,
  website TEXT,
  bio TEXT,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, name)
);

CREATE TABLE contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  company_id UUID REFERENCES companies(id) ON DELETE SET NULL,
  company_name TEXT, -- denormalized to avoid JOIN on search
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  phone_number TEXT,
  job_title TEXT,
  gender TEXT,
  birthday DATE,
  bio TEXT,
  industry TEXT,
  expertise TEXT[],
  location TEXT,
  linkedin_url TEXT,
  website TEXT,
  twitter_url TEXT,
  github_url TEXT,
  portfolio_url TEXT,
  tags TEXT[],
  priority INTEGER DEFAULT 0 CHECK (priority BETWEEN 0 AND 5),
  source TEXT,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  imported_at TIMESTAMPTZ
);

CREATE TABLE contact_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  contact_id UUID NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
  tag TEXT NOT NULL,
  UNIQUE(contact_id, tag)
);

-- Triggers for updated_at
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER companies_touch BEFORE UPDATE ON companies
  FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER contacts_touch BEFORE UPDATE ON contacts
  FOR EACH ROW EXECUTE FUNCTION update_timestamp();

-- Search indexes
CREATE INDEX idx_contacts_user_id ON contacts(user_id);
CREATE INDEX idx_contacts_user_email ON contacts(user_id, email);
CREATE INDEX idx_contacts_tags ON contacts USING GIN(tags);
CREATE INDEX idx_contacts_expertise ON contacts USING GIN(expertise);
CREATE INDEX idx_contacts_company_id ON contacts(company_id);

-- Trigram index for fuzzy search on names and email
CREATE INDEX idx_contacts_name_trgm ON contacts USING GIN(
  (first_name || ' ' || last_name) gin_trgm_ops
);
CREATE INDEX idx_contacts_company_name_trgm ON contacts USING GIN(
  company_name gin_trgm_ops
);

CREATE INDEX idx_companies_user_id ON companies(user_id);
CREATE INDEX idx_companies_name_trgm ON companies USING GIN(name gin_trgm_ops);

-- RLS Policies
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY companies_owner ON companies
  USING (user_id = current_setting('app.current_user', true)::uuid)
  WITH CHECK (user_id = current_setting('app.current_user', true)::uuid);

CREATE POLICY contacts_owner ON contacts
  USING (user_id = current_setting('app.current_user', true)::uuid)
  WITH CHECK (user_id = current_setting('app.current_user', true)::uuid);

CREATE POLICY contact_tags_owner ON contact_tags
  USING (user_id = current_setting('app.current_user', true)::uuid)
  WITH CHECK (user_id = current_setting('app.current_user', true)::uuid);
