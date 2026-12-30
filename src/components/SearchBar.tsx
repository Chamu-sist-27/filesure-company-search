import { useEffect, useRef, useState } from "react";
import {
  getCompanySuggestions,
  searchCompanies,
  type CompanySuggestion,
  type SearchFilters,
} from "../lib/search";
import type { Company } from "../types/company";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  companies: Company[];
  filters: SearchFilters;
  onSelectCompany: (company: Company) => void;
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function HighlightedText({
  text,
  query,
  matchType,
}: {
  text: string;
  query: string;
  matchType: CompanySuggestion["matchType"];
}) {
  const highlightQuery =
    matchType === "company-number"
      ? query.replace(/[^a-z0-9]/gi, "")
      : query.trim();

  if (!highlightQuery) return <>{text}</>;

  const pattern = new RegExp(`(${escapeRegExp(highlightQuery)})`, "gi");
  const parts = text.split(pattern);
  return (
    <>
      {parts.map((part, index) =>
        part.toLowerCase() === highlightQuery.toLowerCase() ? (
          <mark key={`${part}-${index}`}>{part}</mark>
        ) : (
          <span key={`${part}-${index}`}>{part}</span>
        ),
      )}
    </>
  );
}

export function SearchBar({
  value,
  onChange,
  onClear,
  companies,
  filters,
  onSelectCompany,
}: SearchBarProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [suggestions, setSuggestions] = useState<CompanySuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  useEffect(() => {
    if (value.trim().length < 2) {
      setSuggestions([]);
      setOpen(false);
      setHighlightedIndex(-1);
      return;
    }

    setOpen(false);
    setHighlightedIndex(-1);
    const timeout = window.setTimeout(() => {
      setSuggestions(
        getCompanySuggestions(companies, value, filters, 8),
      );
      setOpen(true);
    }, 150);

    return () => window.clearTimeout(timeout);
  }, [value, companies, filters.state, filters.status]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        rootRef.current &&
        !rootRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const totalResults = searchCompanies(companies, value, filters).length;

  const selectSuggestion = (suggestion: CompanySuggestion) => {
    onSelectCompany(suggestion.company);
    setOpen(false);
    setHighlightedIndex(-1);
  };

  const closeDropdown = () => {
    setOpen(false);
    setHighlightedIndex(-1);
  };

  return (
    <div className="search-box" ref={rootRef}>
      <div className="search-field">
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="m21 21-4.35-4.35m2.35-5.15a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z" />
        </svg>
        <label htmlFor="company-search" className="sr-only">
          Search companies
        </label>
        <input
          id="company-search"
          role="combobox"
          type="search"
          value={value}
          maxLength={120}
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls="company-suggestions"
          aria-activedescendant={
            open && highlightedIndex >= 0 && highlightedIndex < suggestions.length
              ? `company-suggestion-${highlightedIndex}`
              : open && highlightedIndex === suggestions.length
                ? "company-view-all"
                : undefined
          }
          placeholder="Search company name, previous name or company number"
          onChange={(event) => onChange(event.target.value)}
          onFocus={() => {
            if (value.trim().length >= 2) setOpen(suggestions.length > 0);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              closeDropdown();
              return;
            }
            if (event.key === "Tab") {
              closeDropdown();
              return;
            }
            if (!open) return;

            const itemCount = suggestions.length + (totalResults > 0 ? 1 : 0);
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setHighlightedIndex((index) =>
                itemCount === 0 ? -1 : (index + 1) % itemCount,
              );
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setHighlightedIndex((index) =>
                itemCount === 0
                  ? -1
                  : index <= 0
                    ? itemCount - 1
                    : index - 1,
              );
            } else if (event.key === "Enter") {
              if (highlightedIndex >= 0 && highlightedIndex < suggestions.length) {
                event.preventDefault();
                selectSuggestion(suggestions[highlightedIndex]);
              } else if (highlightedIndex === suggestions.length) {
                event.preventDefault();
                closeDropdown();
              } else {
                closeDropdown();
              }
            }
          }}
        />
        {value && (
          <button
            type="button"
            className="clear-search"
            onClick={() => {
              onClear();
              setSuggestions([]);
              setOpen(false);
              setHighlightedIndex(-1);
            }}
          >
            Clear
          </button>
        )}
      </div>

      {open && suggestions.length > 0 && (
        <div
          id="company-suggestions"
          className="suggestions"
          role="listbox"
          aria-label="Company suggestions"
        >
          {suggestions.map((suggestion, index) => (
            <button
              type="button"
              role="option"
              id={`company-suggestion-${index}`}
              aria-selected={highlightedIndex === index}
              className={`suggestion-option ${highlightedIndex === index ? "suggestion-option--highlighted" : ""
                }`}
              key={suggestion.company.companyNumber}
              onMouseEnter={() => setHighlightedIndex(index)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => selectSuggestion(suggestion)}
            >
              <span className="suggestion-main">
                <span className="suggestion-name">
                  <HighlightedText
                    text={suggestion.company.name}
                    query={value}
                    matchType={suggestion.matchType}
                  />
                </span>
                {suggestion.matchType === "former" && (
                  <span className="suggestion-former">
                    Formerly:{" "}
                    <HighlightedText
                      text={suggestion.matchedText}
                      query={value}
                      matchType="former"
                    />
                  </span>
                )}
              </span>
              <span className="suggestion-meta">
                <span>
                  <HighlightedText
                    text={suggestion.company.companyNumber}
                    query={value}
                    matchType="company-number"
                  />
                </span>
              </span>
            </button>
          ))}
          {totalResults > 0 && (
            <button
              type="button"
              role="option"
              id="company-view-all"
              aria-selected={highlightedIndex === suggestions.length}
              className={`view-all ${highlightedIndex === suggestions.length ? "view-all--highlighted" : ""
                }`}
              onMouseEnter={() => setHighlightedIndex(suggestions.length)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={closeDropdown}
            >
              View all {totalResults} {totalResults === 1 ? "result" : "results"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
