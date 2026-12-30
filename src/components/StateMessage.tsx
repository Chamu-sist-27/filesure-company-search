interface StateMessageProps {
  type: "error" | "no-results";
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function StateMessage({
  type,
  title,
  description,
  actionLabel,
  onAction,
}: StateMessageProps) {
  return (
    <div className={`state-message state-message--${type}`} role={type === "error" ? "alert" : undefined}>
      <div className="state-message__icon" aria-hidden="true">
        {type === "error" ? "!" : "?"}
      </div>
      <h2>{title}</h2>
      <p>{description}</p>
      {actionLabel && onAction && (
        <button type="button" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
