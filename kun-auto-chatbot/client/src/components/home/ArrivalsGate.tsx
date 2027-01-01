import { lazy, Suspense, useEffect, useRef, useState } from "react";

const ArrivalsSlot = lazy(() => import("@/components/home/ArrivalsSlot"));

export default function ArrivalsGate({ cars }: { cars: { id: number; brand: string; model: string; photoUrls?: string | null }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [desk, setDesk] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine) and (min-width: 1024px)");
    const sync = () => setDesk(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!desk) return;
    const node = ref.current;
    if (!node || ready) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      io.disconnect();
      setReady(true);
    }, { rootMargin: "240px" });
    io.observe(node);
    return () => io.disconnect();
  }, [desk, ready]);

  if (!desk) return null;
  if (!ready) return <div ref={ref} className="container fx-arrivals fx-arrivals-hold" style={{ minHeight: "18rem" }} aria-hidden="true" />;
  return (
    <Suspense fallback={<div className="container fx-arrivals" style={{ minHeight: "18rem" }} aria-hidden="true" />}>
      <ArrivalsSlot cars={cars} />
    </Suspense>
  );
}
