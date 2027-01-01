import { lazy, Suspense, useEffect, useState } from "react";
import { HoursFallback } from "./HoursFallback";

const HoursPill = lazy(() => import("./HoursPill"));

/** Live hours stay off the first desktop paint. Phones never import this module. */
export default function DeferredHoursPill() {
  const [live, setLive] = useState(false);
  useEffect(() => {
    const start = () => setLive(true);
    window.addEventListener("pointerdown", start, { once: true, passive: true });
    window.addEventListener("keydown", start, { once: true });
    return () => {
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("keydown", start);
    };
  }, []);
  if (!live) return <HoursFallback />;
  return (
    <Suspense fallback={<HoursFallback />}>
      <HoursPill />
    </Suspense>
  );
}
