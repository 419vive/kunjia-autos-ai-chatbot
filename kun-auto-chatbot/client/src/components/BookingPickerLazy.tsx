import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { BookingPickerProps } from "./BookingPicker";
import "@/booking-picker.css";

const BookingPicker = lazy(() => import("./BookingPicker"));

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
        if (entries.some((entry) => entry.isIntersecting)) {
          setShow(true);
          observer.disconnect();
        }
      },
      { rootMargin: "280px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="booking-picker-reserve">
      {show ? (
        <Suspense fallback={<div className="booking-picker-fallback" aria-hidden="true" />}>
          <BookingPicker {...props} />
        </Suspense>
      ) : (
        <div className="booking-picker-fallback" aria-hidden="true" />
      )}
    </div>
  );
}
