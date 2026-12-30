import type { Company } from "../types/company";

const capitalFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const statusClass = (status: string) => status.toLowerCase().replace(/\s+/g, "-");

export function CompanyCard({ company }: { company: Company }) {
  const incorporated = dateFormatter.format(
    new Date(`${company.incorporated}T00:00:00Z`),
  );

  return (
    <article className="company-card">
      <div className="company-card__header">
        <div>
          <span className="company-number">{company.companyNumber}</span>
          <h2>{company.name}</h2>
        </div>
        <span className={`status status--${statusClass(company.status)}`}>
          {company.status}
        </span>
      </div>

      {company.oldName && (
        <p className="previous-name">
          <span>Previously</span>
          {company.oldName}
        </p>
      )}

      <dl className="company-details">
        <div>
          <dt>State</dt>
          <dd>{company.state}</dd>
        </div>
        <div>
          <dt>Incorporated</dt>
          <dd>{incorporated}</dd>
        </div>
        <div>
          <dt>Paid-up capital</dt>
          <dd>{capitalFormatter.format(company.paidUpCapitalInr)}</dd>
        </div>
      </dl>
    </article>
  );
}
