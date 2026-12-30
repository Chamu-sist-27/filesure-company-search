import Papa from "papaparse";
import type { Company, CsvParseResult } from "../types/company";

interface RawCompany {
  company_number?: string;
  name?: string;
  old_name?: string;
  state?: string;
  incorporated?: string;
  status?: string;
  paid_up_capital_inr?: string;
}

const REQUIRED_HEADERS = [
  "company_number",
  "name",
  "old_name",
  "state",
  "incorporated",
  "status",
  "paid_up_capital_inr",
] as const;

const clean = (value: string | undefined) => value?.trim() ?? "";

const isIsoDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
};

export function parseCompaniesCsv(csvText: string): CsvParseResult {
  const parsed = Papa.parse<RawCompany>(csvText, {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (header) => header.trim(),
  });

  const warnings: string[] = [];
  const headers = parsed.meta.fields ?? [];
  const missingHeaders = REQUIRED_HEADERS.filter(
    (header) => !headers.includes(header),
  );

  if (missingHeaders.length > 0) {
    throw new Error(`The CSV is missing required columns: ${missingHeaders.join(", ")}`);
  }

  if (parsed.errors.length > 0) {
    warnings.push(
      `${parsed.errors.length} CSV parsing warning${parsed.errors.length === 1 ? "" : "s"} were found.`,
    );
  }

  const companies: Company[] = [];
  const seenCompanyNumbers = new Set<string>();

  parsed.data.forEach((row, index) => {
    const companyNumber = clean(row.company_number);
    const name = clean(row.name);
    const oldName = clean(row.old_name);
    const state = clean(row.state);
    const incorporated = clean(row.incorporated);
    const status = clean(row.status);
    const capitalText = clean(row.paid_up_capital_inr);

    const requiredValues = [
      companyNumber,
      name,
      state,
      incorporated,
      status,
      capitalText,
    ];

    if (requiredValues.some((value) => value.length === 0)) {
      warnings.push(`Row ${index + 2} was skipped because a required value is missing.`);
      return;
    }

    if (!isIsoDate(incorporated)) {
      warnings.push(`Row ${index + 2} was skipped because its incorporation date is invalid.`);
      return;
    }

    if (!/^\d+$/.test(capitalText)) {
      warnings.push(`Row ${index + 2} was skipped because its paid-up capital is invalid.`);
      return;
    }

    if (seenCompanyNumbers.has(companyNumber)) {
      warnings.push(`Row ${index + 2} was skipped because its company number is duplicated.`);
      return;
    }

    seenCompanyNumbers.add(companyNumber);
    companies.push({
      companyNumber,
      name,
      oldName: oldName || null,
      state,
      incorporated,
      status,
      paidUpCapitalInr: Number(capitalText),
    });
  });

  if (companies.length === 0) {
    throw new Error("No valid company records could be read from the CSV.");
  }

  return { companies, warnings };
}
