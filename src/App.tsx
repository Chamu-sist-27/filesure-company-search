import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { CompanyCard } from "./components/CompanyCard";
import { Filters } from "./components/Filters";
import { SearchBar } from "./components/SearchBar";
import { StateMessage } from "./components/StateMessage";
import { parseCompaniesCsv } from "./lib/csv";
import { searchCompanies } from "./lib/search";
import type { Company } from "./types/company";

const PAGE_SIZE = 24;

function LoadingResults() {
  return (
    <div className="loading-grid" aria-label="Loading companies">
      {Array.from({ length: 6 }, (_, index) => (
        <div className="loading-card" key={index}>
          <span />
          <span />
          <span />
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [query, setQuery] = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCompanies() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch("/companies.csv", {
          signal: controller.signal,
          cache: "no-cache",
        });
        if (!response.ok) {
          throw new Error(`The company dataset could not be loaded (${response.status}).`);
        }
        const csvText = await response.text();
        const parsed = parseCompaniesCsv(csvText);
        setCompanies(parsed.companies);
        setWarnings(parsed.warnings);
      } catch (caught) {
        if (caught instanceof DOMException && caught.name === "AbortError") return;
        setError(
          caught instanceof Error
            ? caught.message
            : "An unexpected error occurred while loading the company dataset.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadCompanies();
    return () => controller.abort();
  }, [retryKey]);

  const states = useMemo(
    () => [...new Set(companies.map((company) => company.state))].sort(),
    [companies],
  );
  const statuses = useMemo(
    () => [...new Set(companies.map((company) => company.status))].sort(),
    [companies],
  );

  const results = useMemo(
    () =>
      searchCompanies(companies, deferredQuery, {
        state: stateFilter,
        status: statusFilter,
      }),
    [companies, deferredQuery, stateFilter, statusFilter],
  );

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [deferredQuery, stateFilter, statusFilter]);

  const clearSearch = () => setQuery("");
  const clearFilters = () => {
    setStateFilter("");
    setStatusFilter("");
  };
  const clearAll = () => {
    clearSearch();
    clearFilters();
  };

  const visibleResults = results.slice(0, visibleCount);
  const hasFilters = Boolean(stateFilter || statusFilter);
  const hasSearch = Boolean(query.trim());

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            FS
          </span>
          <span>FileSure</span>
        </div>
        <span className="header-note">Company intelligence</span>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">Company registry search</p>
            <h1>Find the right company with confidence.</h1>
            <p className="hero-description">
              Search current or previous names and company numbers. Fuzzy matching helps
              when a name is misspelled.
            </p>
          </div>

          <div className="search-panel">
            <SearchBar
              value={query}
              onChange={setQuery}
              onClear={clearSearch}
              companies={companies}
              filters={{
                state: stateFilter,
                status: statusFilter,
              }}
              onSelectCompany={(company) => setQuery(company.companyNumber)}
            />
            <Filters
              states={states}
              statuses={statuses}
              state={stateFilter}
              status={statusFilter}
              onStateChange={setStateFilter}
              onStatusChange={setStatusFilter}
              onClear={clearFilters}
              hasFilters={hasFilters}
            />
          </div>
        </section>

        {warnings.length > 0 && (
          <aside className="warning-banner" role="status">
            <strong>Dataset notice:</strong> {warnings.length} record
            {warnings.length === 1 ? "" : "s"} could not be displayed exactly as supplied.
          </aside>
        )}

        <section className="results-section" aria-live="polite">
          {loading ? (
            <LoadingResults />
          ) : error ? (
            <StateMessage
              type="error"
              title="We couldn't load the company dataset"
              description={error}
              actionLabel="Try again"
              onAction={() => setRetryKey((key) => key + 1)}
            />
          ) : results.length === 0 ? (
            <StateMessage
              type="no-results"
              title="No companies match"
              description={
                hasSearch || hasFilters
                  ? "Try a broader name, check the company number, or reset one of your filters."
                  : "No company records are available."
              }
              actionLabel="Clear search and filters"
              onAction={clearAll}
            />
          ) : (
            <>
              <div className="results-summary">
                <div>
                  <p className="eyebrow">Search results</p>
                  <h2>
                    {results.length} {results.length === 1 ? "company" : "companies"}
                  </h2>
                </div>
                <p>
                  {hasSearch ? "Best matches appear first" : "Browse all company records"}
                </p>
              </div>

              <div className="results-grid">
                {visibleResults.map((company) => (
                  <CompanyCard company={company} key={company.companyNumber} />
                ))}
              </div>

              {visibleCount < results.length && (
                <button
                  type="button"
                  className="load-more"
                  onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                >
                  Load more companies
                </button>
              )}
            </>
          )}
        </section>
      </main>

      <footer>
        <span>FileSure company search</span>
        <span>Source: supplied company dataset</span>
      </footer>
    </div>
  );
}
