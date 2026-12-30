---
title: "Company search app prompt for Codex"
exported: "Dec 30, 2026, 1:38 PM"
url: "https://claude.ai/chat/10ba37e4-4538-3afd-b05a-f785f602b7a9"
messages: 6
---

# Company search app prompt for Codex

## Human (Dec 30, 2026, 12:30 PM):

I need to build a Company Search Application for a dataset containing approximately 600 companies.

Objective: Build a professional and responsive company search page that helps users find the correct company even when they enter misspelled names, previous company names or company identification numbers.

Preferred Technologies:

* React with TypeScript
* Vite
* CSS
* PapaParse for CSV parsing
* Recommend a suitable fuzzy-search library.

Functional Requirements:

* Search using company names, previous names and identification numbers.
* Support spelling mistakes and partial matches.
* Prioritise exact matches over approximate matches.
* Display relevant company details.
* Handle empty searches and no-result scenarios.

Important Constraints:

* Use the actual dataset without altering company information.
* Avoid duplicate results.
* Ensure search accuracy and performance.
* Maintain a professional and responsive UI.

Task: Analyse these requirements and help me  prepare a comprehensive, professionally structured short and crisp prompt  to give Codex in VS Code.

Include the project architecture, technology choices, functional requirements, important constraints, search logic and implementation steps.

Also identify any missing requirements or technical considerations. Do not start coding. Focus only on preparing the best possible development prompt.

---

## Claude:

I need to build a company search application

**Objective:**
Build a professional, responsive company search page that helps users find the correct company from a dataset of 600 companies, even when they enter misspelt names, previous company names or company identification numbers.

**Technology preferences:**

- React with TypeScript
- Vite
- CSS for styling
- PapaParse for CSV parsing
- Fuse.js for fuzzy search
- Vercel for deployment

**Functional requirements:**

1. Search companies by registered name, previous name and company number.
2. Support approximate and misspelt search queries.
3. Display relevant company information so users can distinguish between companies with similar names.
4. Provide state and company-status filters.
5. Support combining search queries with filters.
6. Include useful empty, loading, error and no-results states.
7. Handle empty queries, long inputs, special characters and unexpected CSV values gracefully.

**Important constraints:**

- Use the provided CSV dataset as the source of truth.
- Keep the application frontend-only; a backend is unnecessary for this dataset.
- Ensure search and filtering work together correctly.
- Avoid unnecessary dependencies and overengineering.
- Make the application responsive across desktop and mobile.

**First step:**
Inspect the existing workspace and the provided CSV file. Identify its column names, data types, missing values and any inconsistencies.

Based on the actual dataset, propose a simple application architecture, search strategy and implementation plan. Do not assume CSV column names.

I want a clean, maintainable implementation that is suitable for a real business-facing product. Explain any important technical decisions before proceeding.

---

## Human (Dec 30, 2026, 12:30 PM):

give prompt to start implementation

---

## Claude:

The dataset analysis and proposed architecture look good. Let's proceed with implementation.
Start building the application now instead of providing another plan.
Implementation steps:

1. Scaffold a React + TypeScript application using Vite in the current workspace.
2. Install and configure PapaParse and Fuse.js.
3. Organize the code using the proposed component and utility structure.
4. Move or copy the existing `companies.csv` into `public/companies.csv`.
5. Implement CSV loading, data validation and error handling.
6. Implement fuzzy search across company names, previous names and company numbers.
7. Give exact company-number matches priority over approximate matches.
8. Implement state and status filters that work together with search.
9. Build the responsive search interface and company result cards.

Design direction:
Create a premium, professional business-facing interface suitable for FileSure. Use a clean visual hierarchy, refined typography, balanced spacing and a restrained colour palette. Avoid generic template-like styling.
Development expectations:

* Use reusable, typed components.
* Keep search logic separate from UI components.
* Handle loading, empty, error and no-results states.
* Ensure the application works on desktop and mobile.
* Do not use mock company data when the supplied CSV is available.
* Avoid unnecessary dependencies.

Implement the application in logical stages. Create and modify the actual project files, install dependencies and run the application.
After implementation, run the production build, identify any errors and fix them. Report which files were created, what functionality is working and anything that still needs attention.
Do not stop after generating a plan or code snippets. I expect a working application in the current workspace.

---

## Human (Dec 30, 2026, 1:04 PM):

Let's add a new responsive feature
Search Autocomplete: Implement a dropdown-based autocomplete feature. As the user types a company name (e.g., "Yash"), dynamically display all matching or similar company names in a dropdown (e.g., Yashodeep Healthcare, Yashodeep Foods). Allow users to select a suggestion to perform the search.

Task: genereate a prompt to implement this

---

## Claude:

[updated: 2026-12-30T06:45:15.626862+00:00] [size: 1020 of 49152 bytes — 48132 free] [version: 58c09b3d23e3] (pass as if_version on your next write or edit of this path)
---
name: company-search
description: Company search web app over a 600-company CSV (React, TypeScript, Vite, PapaParse, Fuse.js, Vercel): requirements and constraints
sources: [chat]
aliases: [company search application, company search page]
---

- [stated] needs to build a professional, responsive company search page over a CSV dataset of 600 companies, so users find the right company despite misspellings, previous names or company numbers
- [stated] preferences: React with TypeScript, Vite, CSS, PapaParse, Fuse.js, Vercel; frontend-only, no unnecessary dependencies or overengineering
- [stated] requirements: search by registered name, previous name and company number; fuzzy matching; state and status filters combined with search; empty, loading, error and no-results states; graceful handling of odd input and CSV values
- [stated] first step: inspect workspace and CSV without assuming column names, then propose architecture, search strategy and plan, explaining key technical decisions before proceeding

--- Artifact ---
- [stated] adding a responsive search autocomplete: dropdown of matching or similar company names as the user types; selecting a suggestion performs the search
--- end ---Append accepted (159 bytes, file is now 1179 of 49152 bytes), pending a content check that completes before this reply ends — you will hear back only if it is refused. [version: fb593f7011ec] (pass as if_version on your next edit of this path)```text
Add a search autocomplete feature to the existing Company Search Application.
First review the current search logic, components and filters, then implement
the feature directly. Reuse the existing Fuse.js setup and add no new
dependencies.

Behaviour
- Show a dropdown of suggestions once the user types 2 or more characters.
- Match current names, previous names and company numbers, including partial
  and misspelt input (e.g. "Yash" → companies such as Yashodeep Healthcare,
  if present in the CSV).
- Rank: exact match, then starts-with, then contains, then fuzzy.
- Show up to 8 suggestions, with a "View all X results" option.
- Each suggestion shows company name, company number, state and status, with
  the matched text highlighted where possible.
- For a previous-name match, show "Formerly: <name>".
- List each company only once.
- Respect the active state and status filters.

Selection
- Selecting a suggestion fills the search box, closes the dropdown and shows
  that exact company, identified by company number (not by name alone).
- Pressing Enter with nothing highlighted runs a normal search.

Interaction and accessibility
- Support Up/Down, Enter, Escape and Tab.
- Close on outside click; hide when the input is cleared.
- Follow the ARIA combobox/listbox pattern.
- Debounce input by about 150 ms and never show stale suggestions.

Responsive design
- Match the existing visual style.
- On mobile: full-width, scrollable dropdown with touch targets of at least
  44px, usable with the on-screen keyboard open.

Constraints
- Use only the supplied CSV data, unaltered.
- Keep search logic separate from UI, in typed, reusable components.
- Do not break existing search or filtering.

Verification
Test partial, misspelt, previous-name, company-number, no-match and
special-character queries, plus keyboard and mobile use. Run the production
build, fix any errors and report the files changed.
```

I added a few things you didn't specify: the 2-character minimum, the 8-suggestion limit, keyboard support and filter behaviour. The limit keeps the dropdown usable, while "View all" still gives access to every match. Adjust these if you want something different.

---

