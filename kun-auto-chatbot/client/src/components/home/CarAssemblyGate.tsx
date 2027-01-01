import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import CarAssemblyStatic from "./CarAssemblyStatic";

const CarAssemblySection = lazy(() => import("./CarAssemblySection"));

class AssemblyChunkBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <CarAssemblyStatic /> : this.props.children;
  }
}

/** Keep the homepage entry small: paint the static block, then load the scene near the viewport. */
export default function CarAssemblyGate() {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [desktop, setDesktop] = useState(false);

  useEffect(() => {
    const sync = () => {
      const fine = window.matchMedia("(pointer: fine) and (min-width: 1024px)").matches;
      const motion = document.documentElement.dataset.motion === "on";
      setDesktop(fine && motion);
    };
    sync();
    const media = window.matchMedia("(pointer: fine) and (min-width: 1024px)");
    const motion = new MutationObserver(sync);
    media.addEventListener("change", sync);
    motion.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
    return () => {
      media.removeEventListener("change", sync);
      motion.disconnect();
    };
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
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
      {near && desktop ? (
        <AssemblyChunkBoundary>
          <Suspense fallback={<CarAssemblyStatic />}>
            <CarAssemblySection />
          </Suspense>
        </AssemblyChunkBoundary>
      ) : (
        <CarAssemblyStatic />
      )}
    </div>
  );
}
