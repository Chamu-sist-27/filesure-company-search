interface FiltersProps {
  states: string[];
  statuses: string[];
  state: string;
  status: string;
  onStateChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onClear: () => void;
  hasFilters: boolean;
}

export function Filters({
  states,
  statuses,
  state,
  status,
  onStateChange,
  onStatusChange,
  onClear,
  hasFilters,
}: FiltersProps) {
  return (
    <div className="filters">
      <label>
        <span>State</span>
        <select value={state} onChange={(event) => onStateChange(event.target.value)}>
          <option value="">All states</option>
          {states.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span>Company status</span>
        <select value={status} onChange={(event) => onStatusChange(event.target.value)}>
          <option value="">All statuses</option>
          {statuses.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      {hasFilters && (
        <button type="button" className="clear-filters" onClick={onClear}>
          Reset filters
        </button>
      )}
    </div>
  );
}
