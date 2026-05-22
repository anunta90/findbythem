import { describe, expect, it } from "vitest";
import { parseCsvText, MAX_ROWS } from "@/modules/contacts/import/csv-parse";
import { autoMap, CANONICAL_FIELDS } from "@/modules/contacts/import/mapping";
import { validateRows } from "@/modules/contacts/import/validate";

describe("parseCsvText", () => {
  it("parses headers and rows", () => {
    const r = parseCsvText("first,last,email\nAda,Lovelace,ada@example.com\n");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.headers).toEqual(["first", "last", "email"]);
    expect(r.rows).toEqual([{ first: "Ada", last: "Lovelace", email: "ada@example.com" }]);
  });

  it("trims whitespace in headers and values", () => {
    const r = parseCsvText("  first , last \n  Ada  ,  Lovelace  \n");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.headers).toEqual(["first", "last"]);
    expect(r.rows[0]).toEqual({ first: "Ada", last: "Lovelace" });
  });

  it("rejects empty input", () => {
    const r = parseCsvText("");
    expect(r.ok).toBe(false);
  });

  it("rejects header-only input", () => {
    const r = parseCsvText("first,last\n");
    expect(r.ok).toBe(false);
  });

  it("rejects CSV exceeding row cap", () => {
    const rows = Array.from({ length: MAX_ROWS + 1 }, (_, i) => `A${i},B${i}`).join("\n");
    const r = parseCsvText(`first,last\n${rows}\n`);
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.error).toMatch(/max is/);
  });
});

describe("autoMap", () => {
  it("matches common synonyms", () => {
    const m = autoMap(["First Name", "Last Name", "Email Address", "Phone"]);
    expect(m.first_name).toBe("First Name");
    expect(m.last_name).toBe("Last Name");
    expect(m.email).toBe("Email Address");
    expect(m.phone_number).toBe("Phone");
  });

  it("matches the canonical name itself", () => {
    const m = autoMap(["company_name", "job_title"]);
    expect(m.company_name).toBe("company_name");
    expect(m.job_title).toBe("job_title");
  });

  it("does not double-assign a single header to multiple fields", () => {
    const m = autoMap(["name"]);
    const assignedTo = CANONICAL_FIELDS.filter((f) => m[f] === "name");
    expect(assignedTo.length).toBeLessThanOrEqual(1);
  });

  it("returns empty mapping for unrelated headers", () => {
    const m = autoMap(["foo", "bar", "baz"]);
    expect(Object.keys(m).length).toBe(0);
  });
});

describe("validateRows", () => {
  const mapping = { first_name: "first", last_name: "last", email: "email" } as const;

  it("accepts a well-formed row", () => {
    const [first] = validateRows([{ first: "Ada", last: "Lovelace", email: "ada@example.com" }], mapping);
    expect(first?.ok).toBe(true);
  });

  it("rejects a row missing required fields", () => {
    const [first] = validateRows([{ first: "", last: "", email: "ada@example.com" }], mapping);
    expect(first?.ok).toBe(false);
    if (!first || first.ok) return;
    expect(first.errors.length).toBeGreaterThan(0);
  });

  it("rejects an invalid email", () => {
    const [first] = validateRows([{ first: "Ada", last: "L", email: "not-an-email" }], mapping);
    expect(first?.ok).toBe(false);
  });

  it("treats empty email as missing (allowed)", () => {
    const [first] = validateRows([{ first: "Ada", last: "L", email: "" }], mapping);
    expect(first?.ok).toBe(true);
  });

  it("preserves row index in outcomes", () => {
    const [a, b] = validateRows(
      [
        { first: "A", last: "B", email: "" },
        { first: "", last: "", email: "" },
      ],
      mapping,
    );
    expect(a?.index).toBe(0);
    expect(b?.index).toBe(1);
  });
});
