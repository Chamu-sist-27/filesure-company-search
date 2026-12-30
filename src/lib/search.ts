import Fuse, { type IFuseOptions } from "fuse.js";
import type { Company } from "../types/company";

export interface SearchFilters {
  state: string;
  status: string;
}

export type SuggestionMatchKind =
  | "exact"
  | "starts-with"
  | "contains"
  | "fuzzy";

export interface CompanySuggestion {
  company: Company;
  matchedText: string;
  matchKind: SuggestionMatchKind;
  matchType: "current" | "former" | "company-number";
}

const normalizeText = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

const normalizeCompanyNumber = (value: string) =>
  value.toUpperCase().replace(/[^A-Z0-9]/g, "");

const fuseOptions: IFuseOptions<Company> = {
  includeScore: true,
  ignoreLocation: true,
  minMatchCharLength: 2,
  threshold: 0.35,
  keys: [
    { name: "name", weight: 0.55 },
    { name: "oldName", weight: 0.35 },
    { name: "companyNumber", weight: 0.1 },
  ],
};

export function searchCompanies(
  companies: Company[],
  query: string,
  filters: SearchFilters,
): Company[] {
  const normalizedQuery = normalizeText(query);
  let matches: Company[];

  if (!normalizedQuery) {
    matches = companies;
  } else {
    const normalizedNumberQuery = normalizeCompanyNumber(query);
    const exactNumberMatches =
      normalizedNumberQuery.length > 0
        ? companies.filter(
            (company) =>
              normalizeCompanyNumber(company.companyNumber) === normalizedNumberQuery,
          )
        : [];
    if (exactNumberMatches.length > 0) {
      matches = exactNumberMatches;
    } else {
    const fuzzyMatches = new Fuse(companies, fuseOptions)
      .search(normalizedQuery)
      .map((result) => result.item);

      matches = [...fuzzyMatches].filter(
        (company, index, all) =>
          all.findIndex(
            (candidate) => candidate.companyNumber === company.companyNumber,
          ) === index,
      );
    }
  }

  return matches.filter(
    (company) =>
      (!filters.state || company.state === filters.state) &&
      (!filters.status || company.status === filters.status),
  );
}

function getMatchRank(
  company: Company,
  query: string,
): Omit<CompanySuggestion, "company"> | null {
  const normalizedQuery = normalizeText(query);
  const numberQuery = normalizeCompanyNumber(query);
  const candidates: Array<
    Omit<CompanySuggestion, "company" | "matchKind"> & {
      textNormalized: string;
    }
  > = [
    {
      matchedText: company.name,
      matchType: "current",
      textNormalized: normalizeText(company.name),
    },
    ...(company.oldName
      ? [
          {
            matchedText: company.oldName,
            matchType: "former" as const,
            textNormalized: normalizeText(company.oldName),
          },
        ]
      : []),
    {
      matchedText: company.companyNumber,
      matchType: "company-number",
      textNormalized: normalizeCompanyNumber(company.companyNumber),
    },
  ];

  let best: Omit<CompanySuggestion, "company"> | null = null;
  let bestRank = 4;

  for (const candidate of candidates) {
    const candidateQuery =
      candidate.matchType === "company-number" ? numberQuery : normalizedQuery;
    if (!candidateQuery) continue;

    let rank: SuggestionMatchKind | null = null;
    if (candidate.textNormalized === candidateQuery) rank = "exact";
    else if (candidate.textNormalized.startsWith(candidateQuery))
      rank = "starts-with";
    else if (candidate.textNormalized.includes(candidateQuery)) rank = "contains";

    if (rank) {
      const rankValue =
        rank === "exact" ? 0 : rank === "starts-with" ? 1 : 2;
      if (rankValue < bestRank) {
        bestRank = rankValue;
        best = {
          matchedText: candidate.matchedText,
          matchKind: rank,
          matchType: candidate.matchType,
        };
      }
    }
  }

  return best;
}

export function getCompanySuggestions(
  companies: Company[],
  query: string,
  filters: SearchFilters,
  limit = 8,
): CompanySuggestion[] {
  const trimmedQuery = query.trim();
  if (trimmedQuery.length < 2) return [];

  const filtered = companies.filter(
    (company) =>
      (!filters.state || company.state === filters.state) &&
      (!filters.status || company.status === filters.status),
  );

  const ranked: Array<CompanySuggestion & { rank: number }> = [];

  for (const company of filtered) {
    const directMatch = getMatchRank(company, trimmedQuery);
    if (directMatch) {
      const rank =
        directMatch.matchKind === "exact"
          ? 0
          : directMatch.matchKind === "starts-with"
            ? 1
            : 2;
      ranked.push({ company, ...directMatch, rank });
    }
  }

  const directCompanyNumbers = new Set(
    ranked.map((suggestion) => suggestion.company.companyNumber),
  );

  const fuzzy = new Fuse(filtered, fuseOptions)
    .search(normalizeText(trimmedQuery))
    .map((result) => result.item);

  for (const company of fuzzy) {
    if (directCompanyNumbers.has(company.companyNumber)) continue;
    const matchedText =
      company.oldName &&
      normalizeText(company.oldName).includes(normalizeText(trimmedQuery))
        ? company.oldName
        : company.name;
    ranked.push({
      company,
      matchedText,
      matchKind: "fuzzy",
      matchType: company.oldName && matchedText === company.oldName ? "former" : "current",
      rank: 3,
    });
  }

  const unique = new Map<string, CompanySuggestion>();
  for (const suggestion of ranked
    .sort((a, b) => a.rank - b.rank)
    .slice()) {
    if (!unique.has(suggestion.company.companyNumber)) {
      unique.set(suggestion.company.companyNumber, suggestion);
    }
  }

  return [...unique.values()].slice(0, limit);
}
