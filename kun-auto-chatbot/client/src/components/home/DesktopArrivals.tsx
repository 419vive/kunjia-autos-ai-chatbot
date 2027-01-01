import { lazy, Suspense, useEffect, useState } from "react";

const ArrivalsGate = lazy(() => import("./ArrivalsGate"));

/** Desktop-only arrivals. Phones never import this module. */
export default function DesktopArrivals({
  cars,
}: {
  cars: { id: number; brand: string; model: string; photoUrls?: string | null }[];
}) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let idle = 0;
    const start = () => setOn(true);
    if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(start, { timeout: 1500 });
    else start();
    return () => {
      if (idle) window.cancelIdleCallback(idle);
    };
  }, []);
  if (!on) return null;
  return (
    <Suspense fallback={null}>
      <ArrivalsGate cars={cars} />
    </Suspense>
  );
}
