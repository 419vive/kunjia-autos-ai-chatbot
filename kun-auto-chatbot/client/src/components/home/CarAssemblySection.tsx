import { Component, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  ASSEMBLY_STAGES,
  canUseInteractiveAssembly,
  pinProgress,
  readAssemblyCapability,
  stageFromProgress,
} from "@/lib/carAssembly";
import type { AssemblyAutoplayBinding } from "@/lib/assemblyAutoplay";
import { getHomeScroller } from "./homeScroller";
import { CarAssemblyFallbackFigure } from "./CarAssemblyStatic";

const LINE_HREF = "https://page.line.me/825oftez";
const MODEL_URL = "/models/family-sedan.glb";
let assemblyMountGate = Promise.resolve();

class AssemblyErrorBoundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function preloadModel() {
  if (document.querySelector("link[data-car-assembly-model]")) return;
  const link = document.createElement("link");
  link.rel = "preload";
  link.as = "fetch";
  link.href = MODEL_URL;
  link.crossOrigin = "anonymous";
  link.dataset.carAssemblyModel = "1";
  document.head.appendChild(link);
}

function viewIsPast(section: HTMLElement): boolean {
  const nav = document.querySelector(".masthead")?.getBoundingClientRect().height || 56;
  if (section.getBoundingClientRect().bottom <= nav + 8) return true;
  const stock = document.querySelector("#stock");
  return Boolean(stock && stock.getBoundingClientRect().top < window.innerHeight * 0.45);
}

export default function CarAssemblySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<1 | 2 | 3 | 4>(4);
  const interactiveRef = useRef(false);
  const scrollToStockRef = useRef<() => void>(() => {});
  const arrivalRef = useRef({ past: false, stockTop: null as number | null });
  const [interactive, setInteractive] = useState(false);
  const [failed, setFailed] = useState(false);
  const [stage, setStage] = useState<1 | 2 | 3 | 4>(4);
  const [ready3d, setReady3d] = useState(false);

  useLayoutEffect(() => {
    const measure = () => {
      const section = sectionRef.current;
      if (!section || section.classList.contains("is-interactive") || arrivalRef.current.past) return;
      if (!viewIsPast(section)) return;
      const stock = document.querySelector("#stock");
      arrivalRef.current = {
        past: true,
        stockTop: stock ? stock.getBoundingClientRect().top : null,
      };
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    return () => window.removeEventListener("scroll", measure);
  }, []);

  useLayoutEffect(() => {
    if (!interactive || !arrivalRef.current.past) return;
    const stock = document.querySelector("#stock");
    const previousTop = arrivalRef.current.stockTop;
    if (!stock || previousTop == null) return;
    const delta = stock.getBoundingClientRect().top - previousTop;
    if (Math.abs(delta) < 1) return;
    window.scrollBy(0, delta);
  }, [interactive]);

  useEffect(() => {
    const decide = () => {
      const ok = canUseInteractiveAssembly(readAssemblyCapability());
      if (interactiveRef.current === ok) return;
      interactiveRef.current = ok;
      setInteractive(ok);
      if (!ok) setReady3d(false);
      const next = ok ? 1 : 4;
      stageRef.current = next;
      setStage(next);
    };
    decide();
    const desktop = window.matchMedia("(pointer: fine) and (min-width: 1024px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const motion = new MutationObserver(decide);
    desktop.addEventListener("change", decide);
    reduced.addEventListener("change", decide);
    motion.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
    return () => {
      desktop.removeEventListener("change", decide);
      reduced.removeEventListener("change", decide);
      motion.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!interactive || failed) return;
    const section = sectionRef.current;
    const host = canvasHostRef.current;
    const canvas = canvasRef.current;
    if (!section || !host || !canvas) return;

    let handle: { setProgress: (n: number) => void; resize: () => void; dispose: () => void } | null = null;
    let cancelled = false;
    let visible = false;
    let loaded = false;
    let last = -1;
    let frame = 0;
    let driving = false;
    let scrubFromScroll = true;
    let autoplay: AssemblyAutoplayBinding | null = null;
    const abort = new AbortController();
    let released = false;
    let releaseGate = () => {};
    const previousGate = assemblyMountGate;
    assemblyMountGate = new Promise<void>((resolve) => {
      releaseGate = () => {
        if (released) return;
        released = true;
        resolve();
      };
    });
    const scroller = getHomeScroller();

    const progressNow = () => {
      const rect = section.getBoundingClientRect();
      const nav = document.querySelector(".masthead")?.getBoundingClientRect().height || 56;
      return pinProgress(rect.top, section.offsetHeight, window.innerHeight, nav);
    };

    const showProgress = (progress: number) => {
      if (!handle) return;
      last = progress;
      handle.setProgress(progress);
      const next = stageFromProgress(progress);
      if (next !== stageRef.current) {
        stageRef.current = next;
        setStage(next);
      }
    };

    const paint = () => {
      frame = 0;
      if (!handle || !visible || driving || !scrubFromScroll) return;
      const progress = progressNow();
      if (Math.abs(progress - last) < 0.00005) return;
      showProgress(progress);
    };

    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(paint);
    };

    const loadAutoplay = async () => {
      const mod = await import("@/lib/assemblyAutoplay");
      if (cancelled || autoplay) return;
      autoplay = mod.bindAssemblyAutoplay({
        section,
        pin: pinRef.current,
        scroller,
        showProgress,
        setDriving: (next) => {
          driving = next;
          if (next) scrubFromScroll = false;
        },
        arrivedPast: () => arrivalRef.current.past,
      });
      scrollToStockRef.current = () => autoplay?.scrollToStock();
      if (handle) autoplay.noteReady();
    };

    const load = async () => {
      if (loaded || cancelled) return;
      loaded = true;
      preloadModel();
      await previousGate;
      if (cancelled) {
        releaseGate();
        return;
      }
      try {
        const mod = await import("@/carAssemblyScene");
        if (cancelled) return;
        handle = await mod.mountCarAssembly(canvas, host, abort.signal);
        if (cancelled) {
          handle.dispose();
          handle = null;
          return;
        }
        setReady3d(true);
        last = -1;
        schedule();
        autoplay?.noteReady();
      } catch (error) {
        const aborted = abort.signal.aborted || (error instanceof DOMException && error.name === "AbortError");
        if (!cancelled && !aborted) setFailed(true);
      } finally {
        releaseGate();
      }
    };

    void loadAutoplay();

    if (typeof IntersectionObserver === "undefined") {
      visible = true;
      preloadModel();
      void load();
      schedule();
    }
    const io =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(
            (entries) => {
              visible = entries.some((entry) => entry.isIntersecting);
              if (visible) {
                preloadModel();
                void load();
                schedule();
              }
            },
            { root: null, rootMargin: "280px 0px", threshold: 0.01 },
          );
    io?.observe(section);

    const onScroll = () => {
      autoplay?.onScroll();
      if (!driving) scrubFromScroll = true;
      if (!visible) return;
      schedule();
    };
    const onResize = () => {
      handle?.resize();
      last = -1;
      schedule();
    };
    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelled = true;
      abort.abort();
      autoplay?.dispose();
      io?.disconnect();
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (frame) cancelAnimationFrame(frame);
      handle?.dispose();
      if (!loaded) releaseGate();
      scrollToStockRef.current = () => {};
    };
  }, [interactive, failed]);

  const show3d = interactive && !failed;
  const active = ASSEMBLY_STAGES[stage - 1];

  return (
    <section
      ref={sectionRef}
      id="car-assembly"
      className={`car-assembly${show3d ? " is-interactive" : ""}`}
      aria-labelledby="car-assembly-title"
    >
      <div ref={pinRef} className="car-assembly-pin">
        <div className="car-assembly-copy">
          <p className="car-assembly-kicker">展示動畫</p>
          <h2 id="car-assembly-title" className="font-display">
            {show3d ? active.headline : ASSEMBLY_STAGES[3].headline}
          </h2>
          <p className="car-assembly-note">展示動畫，實際車輛請看下方庫存</p>
        </div>

        <div className="car-assembly-stage">
          {!ready3d || !show3d ? <CarAssemblyFallbackFigure /> : null}
          {show3d ? (
            <AssemblyErrorBoundary onFail={() => setFailed(true)}>
              <div ref={canvasHostRef} className={`car-assembly-canvas${ready3d ? " is-ready" : ""}`}>
                <canvas ref={canvasRef} aria-hidden="true" />
              </div>
            </AssemblyErrorBoundary>
          ) : null}
        </div>

        {show3d ? (
          <button type="button" className="car-assembly-skip" onClick={() => scrollToStockRef.current()}>
            看實車 ↓
          </button>
        ) : null}

        {show3d ? (
          <ol className="car-assembly-progress" aria-label="組裝進度">
            {ASSEMBLY_STAGES.map((item) => (
              <li key={item.id} className={item.id === stage ? "is-active" : undefined} aria-current={item.id === stage ? "step" : undefined}>
                <span>{item.label}</span>
              </li>
            ))}
          </ol>
        ) : null}

        <div className="car-assembly-actions">
          <a href="#stock" className="btn-detail">
            看全部在售車
          </a>
          <a href={LINE_HREF} target="_blank" rel="noopener noreferrer" className="btn-line">
            LINE 詢問
          </a>
        </div>
      </div>
    </section>
  );
}
