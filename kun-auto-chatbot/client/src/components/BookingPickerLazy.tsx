import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { SHOP_LINE_ID, SHOP_PHONE } from "@shared/shopConfig";
import type { BookingPickerProps } from "./BookingPicker";

const BookingPicker = lazy(() => import("./BookingPicker"));
const LINE_CHAT_URL = `https://line.me/R/ti/p/${encodeURIComponent(SHOP_LINE_ID)}`;

class BookingPickerBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section aria-labelledby="booking-picker-fallback-title" style={{ padding: "1.5rem 0", color: "var(--foreground)" }}>
        <h2 id="booking-picker-fallback-title" className="font-display" style={{ margin: 0, fontSize: "1.75rem" }}>預約看車</h2>
        <p style={{ margin: "0.5rem 0 0", lineHeight: 1.6 }}>預約選單暫時打不開。請直接用 LINE 或打電話，老闆會回覆確認時間。</p>
        <a href={LINE_CHAT_URL} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", minHeight: 48, marginTop: "1rem" }}>
          打開 LINE {SHOP_LINE_ID}
        </a>
        <a className="tabular-nums" href={`tel:${SHOP_PHONE.replace(/-/g, "")}`} style={{ display: "inline-flex", alignItems: "center", minHeight: 48, marginTop: "0.5rem" }}>
          或直接打電話 {SHOP_PHONE}
        </a>
      </section>
    );
  }
}

export default function BookingPickerLazy(props: BookingPickerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setShow(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setShow(true);
        observer.disconnect();
      },
      { rootMargin: "0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="booking-picker-reserve"
      style={{
        minHeight: "68rem",
        paddingBottom: "6rem",
        borderTop: props.allowCarField ? "1px solid var(--border)" : undefined,
        background: props.allowCarField ? "var(--background)" : undefined,
      }}
    >
      {show ? (
        <BookingPickerBoundary>
          <Suspense fallback={<div className="booking-picker-fallback" aria-hidden="true" style={{ minHeight: "68rem" }} />}>
            <BookingPicker {...props} />
          </Suspense>
        </BookingPickerBoundary>
      ) : (
        <div className="booking-picker-fallback" aria-hidden="true" style={{ minHeight: "68rem" }} />
      )}
    </div>
  );
}
