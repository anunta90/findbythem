import Papa from "papaparse";

export const MAX_FILE_BYTES = 5 * 1024 * 1024;
export const MAX_ROWS = 5000;

export type ParseResult =
  | { ok: true; headers: string[]; rows: Record<string, string>[] }
  | { ok: false; error: string };

export function parseCsvText(text: string): ParseResult {
  const result = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (h) => h.trim(),
    transform: (v) => (typeof v === "string" ? v.trim() : v),
  });

  const firstError = result.errors[0];
  if (firstError) {
    return { ok: false, error: `CSV parse error on row ${firstError.row ?? "?"}: ${firstError.message}` };
  }

  const headers = (result.meta.fields ?? []).filter((h) => h.length > 0);
  if (headers.length === 0) {
    return { ok: false, error: "CSV has no header row." };
  }

  const rows = result.data.filter((r) => Object.values(r).some((v) => v && v.length > 0));
  if (rows.length === 0) {
    return { ok: false, error: "CSV has no data rows." };
  }
  if (rows.length > MAX_ROWS) {
    return { ok: false, error: `CSV has ${rows.length} rows; max is ${MAX_ROWS}.` };
  }

  return { ok: true, headers, rows };
}

export async function parseCsvFile(file: File): Promise<ParseResult> {
  if (file.size > MAX_FILE_BYTES) {
    const mb = (file.size / 1024 / 1024).toFixed(1);
    return { ok: false, error: `File is ${mb} MB; max is ${MAX_FILE_BYTES / 1024 / 1024} MB.` };
  }
  const text = await file.text();
  return parseCsvText(text);
}
