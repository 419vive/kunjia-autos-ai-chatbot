import { useEffect, useState } from "react";
import { HOURS_PILL_CLOSED, hoursPillLabel, shopHoursState, type HoursPillState } from "@/lib/shopHours";

export default function HoursPill() {
  const [state, setState] = useState<HoursPillState>("fallback");

  useEffect(() => {
    const sync = () => setState(shopHoursState(new Date()));
    sync();
    const timer = window.setInterval(sync, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <p className={`hours-pill is-${state}`}>
      <span className="hours-pill-dot" aria-hidden="true" />
      <span className="hours-pill-copy">
        <span className="hours-pill-sizer" aria-hidden="true">{HOURS_PILL_CLOSED}</span>
        <span>{hoursPillLabel(state)}</span>
      </span>
    </p>
  );
}
