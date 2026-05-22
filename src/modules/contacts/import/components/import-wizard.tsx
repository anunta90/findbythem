"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { bulkImportContactsAction } from "@/modules/contacts/actions";
import { MAX_FILE_BYTES, MAX_ROWS, parseCsvFile } from "../csv-parse";
import {
  CANONICAL_FIELDS,
  FIELD_LABELS,
  REQUIRED_FIELDS,
  autoMap,
  type CanonicalField,
  type Mapping,
} from "../mapping";
import { validateRows, type RowOutcome } from "../validate";

type Step = "upload" | "map" | "preview" | "done";

const PREVIEW_LIMIT = 20;

export function ImportWizard() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("upload");
  const [parseError, setParseError] = useState<string | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [mapping, setMapping] = useState<Mapping>({});
  const [commitError, setCommitError] = useState<string | null>(null);
  const [insertedCount, setInsertedCount] = useState(0);
  const [isPending, startTransition] = useTransition();

  const outcomes = useMemo<RowOutcome[]>(
    () => (step === "preview" ? validateRows(rows, mapping) : []),
    [step, rows, mapping],
  );
  const validOutcomes = outcomes.filter((o) => o.ok);
  const invalidOutcomes = outcomes.filter((o) => !o.ok);

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setParseError(null);
    const result = await parseCsvFile(file);
    if (!result.ok) {
      setParseError(result.error);
      return;
    }
    setHeaders(result.headers);
    setRows(result.rows);
    setMapping(autoMap(result.headers));
    setStep("map");
  }

  function onMappingChange(field: CanonicalField, header: string) {
    setMapping((prev) => ({ ...prev, [field]: header || undefined }));
  }

  const missingRequired = REQUIRED_FIELDS.filter((f) => !mapping[f]);

  function onCommit() {
    setCommitError(null);
    startTransition(async () => {
      try {
        const payload = validOutcomes.map((o) => (o as Extract<RowOutcome, { ok: true }>).value);
        const inserted = await bulkImportContactsAction(payload);
        setInsertedCount(inserted.length);
        setStep("done");
        router.refresh();
      } catch (e) {
        setCommitError(e instanceof Error ? e.message : "Import failed.");
      }
    });
  }

  return (
    <div className="space-y-6">
      <Stepper step={step} />

      {step === "upload" && (
        <div className="space-y-4 rounded-md border p-6">
          <div>
            <label className="text-sm font-medium">CSV file</label>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={onFileChange}
              className="mt-2 block w-full text-sm file:mr-4 file:rounded-md file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary-foreground hover:file:bg-primary/90"
            />
            <p className="mt-2 text-xs text-muted-foreground">
              First row must be column headers. Max {MAX_ROWS.toLocaleString()} rows,{" "}
              {MAX_FILE_BYTES / 1024 / 1024} MB.
            </p>
          </div>
          {parseError && <p className="text-sm text-destructive">{parseError}</p>}
        </div>
      )}

      {step === "map" && (
        <div className="space-y-4">
          <div className="rounded-md border">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="px-4 py-2 text-left font-medium">Contact field</th>
                  <th className="px-4 py-2 text-left font-medium">CSV column</th>
                </tr>
              </thead>
              <tbody>
                {CANONICAL_FIELDS.map((field) => (
                  <tr key={field} className="border-t">
                    <td className="px-4 py-2">
                      {FIELD_LABELS[field]}
                      {REQUIRED_FIELDS.includes(field) && (
                        <span className="ml-2 text-xs text-destructive">required</span>
                      )}
                    </td>
                    <td className="px-4 py-2">
                      <select
                        value={mapping[field] ?? ""}
                        onChange={(e) => onMappingChange(field, e.target.value)}
                        className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                      >
                        <option value="">— skip —</option>
                        {headers.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {missingRequired.length > 0 && (
            <p className="text-sm text-destructive">
              Map required fields: {missingRequired.map((f) => FIELD_LABELS[f]).join(", ")}.
            </p>
          )}

          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setStep("upload")}>
              Back
            </Button>
            <Button onClick={() => setStep("preview")} disabled={missingRequired.length > 0}>
              Preview ({rows.length} rows)
            </Button>
          </div>
        </div>
      )}

      {step === "preview" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4 rounded-md border bg-muted/50 p-4 text-sm">
            <span>
              <strong>{validOutcomes.length}</strong> valid
            </span>
            <span>
              <strong>{invalidOutcomes.length}</strong> invalid (will be skipped)
            </span>
            <span className="text-muted-foreground">of {outcomes.length} total</span>
          </div>

          <div className="overflow-x-auto rounded-md border">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">#</th>
                  <th className="px-3 py-2 text-left font-medium">Status</th>
                  <th className="px-3 py-2 text-left font-medium">First name</th>
                  <th className="px-3 py-2 text-left font-medium">Last name</th>
                  <th className="px-3 py-2 text-left font-medium">Email</th>
                  <th className="px-3 py-2 text-left font-medium">Company</th>
                  <th className="px-3 py-2 text-left font-medium">Errors</th>
                </tr>
              </thead>
              <tbody>
                {outcomes.slice(0, PREVIEW_LIMIT).map((o) => (
                  <tr key={o.index} className="border-t align-top">
                    <td className="px-3 py-2 text-muted-foreground">{o.index + 1}</td>
                    <td className="px-3 py-2">
                      {o.ok ? (
                        <span className="text-green-600">valid</span>
                      ) : (
                        <span className="text-destructive">invalid</span>
                      )}
                    </td>
                    <td className="px-3 py-2">{o.ok ? o.value.first_name : o.row[mapping.first_name ?? ""] ?? ""}</td>
                    <td className="px-3 py-2">{o.ok ? o.value.last_name : o.row[mapping.last_name ?? ""] ?? ""}</td>
                    <td className="px-3 py-2 text-muted-foreground">
                      {o.ok ? o.value.email || "-" : o.row[mapping.email ?? ""] ?? "-"}
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">
                      {o.ok ? o.value.company_name || "-" : o.row[mapping.company_name ?? ""] ?? "-"}
                    </td>
                    <td className="px-3 py-2 text-xs text-destructive">
                      {o.ok ? "" : o.errors.join("; ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {outcomes.length > PREVIEW_LIMIT && (
              <p className="border-t bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                Showing first {PREVIEW_LIMIT} rows. All {outcomes.length} will be imported (valid ones only).
              </p>
            )}
          </div>

          {commitError && <p className="text-sm text-destructive">{commitError}</p>}

          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setStep("map")} disabled={isPending}>
              Back
            </Button>
            <Button onClick={onCommit} disabled={isPending || validOutcomes.length === 0}>
              {isPending ? "Importing…" : `Import ${validOutcomes.length} contacts`}
            </Button>
          </div>
        </div>
      )}

      {step === "done" && (
        <div className="space-y-4 rounded-md border bg-muted/30 p-6 text-center">
          <p className="text-lg font-medium">Imported {insertedCount} contacts.</p>
          <div className="flex justify-center gap-2">
            <Link href="/contacts">
              <Button>View contacts</Button>
            </Link>
            <Button
              variant="outline"
              onClick={() => {
                setStep("upload");
                setParseError(null);
                setHeaders([]);
                setRows([]);
                setMapping({});
                setInsertedCount(0);
                setCommitError(null);
              }}
            >
              Import another file
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function Stepper({ step }: { step: Step }) {
  const steps: Array<{ key: Step; label: string }> = [
    { key: "upload", label: "1. Upload" },
    { key: "map", label: "2. Map columns" },
    { key: "preview", label: "3. Preview" },
    { key: "done", label: "4. Done" },
  ];
  const activeIdx = steps.findIndex((s) => s.key === step);
  return (
    <ol className="flex items-center gap-2 text-sm">
      {steps.map((s, i) => (
        <li
          key={s.key}
          className={
            i < activeIdx
              ? "text-muted-foreground"
              : i === activeIdx
                ? "font-medium text-foreground"
                : "text-muted-foreground/60"
          }
        >
          {s.label}
          {i < steps.length - 1 && <span className="ml-2 text-muted-foreground/40">›</span>}
        </li>
      ))}
    </ol>
  );
}
