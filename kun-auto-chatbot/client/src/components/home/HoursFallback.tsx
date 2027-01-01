const HOURS_PILL_FALLBACK = "每天 09:30–20:00";
const HOURS_PILL_CLOSED = "現在休息 · 明天 09:30 開";

export function HoursFallback() {
  return (
    <p className="hours-pill is-fallback">
      <span className="hours-pill-dot" aria-hidden="true" />
      <span className="hours-pill-copy">
        <span className="hours-pill-sizer" aria-hidden="true">{HOURS_PILL_CLOSED}</span>
        <span>{HOURS_PILL_FALLBACK}</span>
      </span>
    </p>
  );
}
