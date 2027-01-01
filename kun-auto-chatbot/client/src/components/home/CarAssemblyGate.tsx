import { lazy, Suspense, useEffect, useRef, useState } from "react";
import CarAssemblyStatic from "./CarAssemblyStatic";

const CarAssemblySection = lazy(() => import("./CarAssemblySection"));

/** Keep the homepage entry small: paint the static block, then load the scene near the viewport. */
export default function CarAssemblyGate() {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setNear(true);
      },
      { rootMargin: "280px 0px", threshold: 0.01 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref}>
      {near ? (
        <Suspense fallback={<CarAssemblyStatic />}>
          <CarAssemblySection />
        </Suspense>
      ) : (
        <CarAssemblyStatic />
      )}
    </div>
  );
}
