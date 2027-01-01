import { lazy, Suspense, useEffect, useRef, useState } from "react";

const HomeArrivals = lazy(() =>
  import("./HomeArrivals")
    .then((mod) => ({ default: mod.HomeArrivals }))
    .catch(() => ({ default: () => <div hidden /> })),
);

export default function ArrivalsSlot({ cars }: { cars: { id: number; brand: string; model: string; photoUrls?: string | null }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const io = new IntersectionObserver(([entry]) => { if (entry?.isIntersecting) setShow(true); }, { rootMargin: "240px" });
    io.observe(node);
    return () => io.disconnect();
  }, []);
  const hold = <div ref={ref} className="container fx-arrivals" style={{ minHeight: "18rem" }} aria-hidden="true" />;
  if (!show) return hold;
  return <Suspense fallback={hold}><HomeArrivals cars={cars} /></Suspense>;
}
