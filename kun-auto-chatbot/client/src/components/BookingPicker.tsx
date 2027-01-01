import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { SHOP_NAP } from "@shared/shopConfig";
import {
  bookingDateKey,
  buildBookingDays,
  formatBookingWhen,
  type BookingDay,
} from "@/lib/bookingSlots";
import { buildBookingLineUrl, LINE_OA_FALLBACK_URL } from "@/lib/bookingLine";
import { trackBookingLineClick } from "@/lib/pixels";
import "@/booking-picker.css";

export type BookingPickerProps = {
  vehicleLine?: string;
  listingUrl?: string;
  allowCarField?: boolean;
};

function LineIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63h2.386c.349 0 .63.285.63.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63.349 0 .631.285.631.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
    </svg>
  );
}

function moveRadio<T>(
  event: KeyboardEvent<HTMLButtonElement>,
  items: T[],
  index: number,
  isDisabled: (item: T) => boolean,
  onSelect: (item: T, nextIndex: number) => void,
) {
  const enabled = items
    .map((item, itemIndex) => ({ item, itemIndex }))
    .filter(({ item }) => !isDisabled(item));
  if (enabled.length === 0) return;

  const currentEnabled = enabled.findIndex(({ itemIndex }) => itemIndex === index);
  let nextEnabled = currentEnabled < 0 ? 0 : currentEnabled;

  if (event.key === "ArrowRight" || event.key === "ArrowDown") nextEnabled = (nextEnabled + 1) % enabled.length;
  else if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextEnabled = (nextEnabled - 1 + enabled.length) % enabled.length;
  else if (event.key === "Home") nextEnabled = 0;
  else if (event.key === "End") nextEnabled = enabled.length - 1;
  else return;

  event.preventDefault();
  const next = enabled[nextEnabled];
  onSelect(next.item, next.itemIndex);
}

export default function BookingPicker({ vehicleLine, listingUrl, allowCarField = false }: BookingPickerProps) {
  const titleId = useId();
  const dayLabelId = useId();
  const timeLabelId = useId();
  const [now, setNow] = useState(() => new Date());
  const days = useMemo(() => buildBookingDays(now), [now]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [guestName, setGuestName] = useState("");
  const [phone, setPhone] = useState("");
  const [wantedCar, setWantedCar] = useState("");
  const dayRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const slotRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const timeLabelRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    const refresh = () => setNow(new Date());
    const timer = window.setInterval(refresh, 30_000);
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  const selectedDay = days.find((day) => bookingDateKey(day) === selectedDate) ?? null;
  const availableSlots = selectedDay?.slots ?? [];

  useEffect(() => {
    if (selectedDate && !selectedDay) {
      setSelectedDate(null);
      setSlot(null);
      return;
    }
    if (selectedDay?.disabled) {
      setSelectedDate(null);
      setSlot(null);
      return;
    }
    if (slot && selectedDay && !selectedDay.slots.includes(slot)) {
      setSlot(null);
      timeLabelRef.current?.focus();
    }
  }, [selectedDate, selectedDay, slot]);

  const ready = Boolean(selectedDay && slot);
  const when = selectedDay && slot ? formatBookingWhen(selectedDay, slot) : "";
  const vehicle = (vehicleLine || wantedCar).trim();
  const pageUrl = listingUrl || (typeof window !== "undefined" ? window.location.href.split("#")[0] : "");
  const lineUrl = ready
    ? buildBookingLineUrl({
        vehicle,
        when,
        name: guestName,
        phone,
        url: pageUrl,
      })
    : undefined;

  const selectDay = (day: BookingDay, index: number) => {
    if (day.disabled) return;
    setSelectedDate(bookingDateKey(day));
    if (slot && !day.slots.includes(slot)) setSlot(null);
    dayRefs.current[index]?.focus();
  };

  const selectSlot = (nextSlot: string, index: number) => {
    setSlot(nextSlot);
    slotRefs.current[index]?.focus();
  };

  const onLineClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const freshDays = buildBookingDays(new Date());
    const freshDay = freshDays.find((day) => bookingDateKey(day) === selectedDate);
    if (!freshDay || !slot || freshDay.disabled || !freshDay.slots.includes(slot)) {
      event.preventDefault();
      setNow(new Date());
      setSlot(null);
      timeLabelRef.current?.focus();
      return;
    }
    trackBookingLineClick(freshDay.offset, slot);
  };

  return (
    <section className="booking-picker" aria-labelledby={titleId}>
      <h2 id={titleId} className="booking-picker-title font-display">預約看車</h2>
      <p className="booking-picker-lead">選日期和時間，再用 LINE 傳給老闆。{SHOP_NAP.hoursPublic}。</p>

      <div className="booking-picker-block">
        <p id={dayLabelId} className="booking-picker-label">選日期</p>
        <div className="booking-day-grid" role="radiogroup" aria-labelledby={dayLabelId}>
          {days.map((day, index) => {
            const selected = bookingDateKey(day) === selectedDate;
            return (
              <button
                key={bookingDateKey(day)}
                ref={(node) => {
                  dayRefs.current[index] = node;
                }}
                type="button"
                role="radio"
                className="booking-day-tile"
                aria-checked={selected}
                aria-disabled={day.disabled}
                disabled={day.disabled}
                tabIndex={selected || (selectedDate === null && index === days.findIndex((item) => !item.disabled)) ? 0 : -1}
                onClick={() => selectDay(day, index)}
                onKeyDown={(event) =>
                  moveRadio(event, days, index, (item) => item.disabled, (item, nextIndex) => selectDay(item, nextIndex))
                }
              >
                {day.disabled ? (
                  <span className="booking-day-full">{day.disabledLabel}</span>
                ) : (
                  <>
                    <span className="booking-day-name">{day.tileLabel}</span>
                    <span className="booking-day-date tabular-nums">{day.dateLabel}</span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="booking-picker-block">
        <p id={timeLabelId} ref={timeLabelRef} tabIndex={-1} className="booking-picker-label">選時間</p>
        {selectedDay ? (
          <div className="booking-slot-grid" role="radiogroup" aria-labelledby={timeLabelId}>
            {availableSlots.map((item, index) => {
              const selected = item === slot;
              return (
                <button
                  key={item}
                  ref={(node) => {
                    slotRefs.current[index] = node;
                  }}
                  type="button"
                  role="radio"
                  className="booking-slot-pill"
                  aria-checked={selected}
                  tabIndex={selected || (slot === null && index === 0) ? 0 : -1}
                  onClick={() => selectSlot(item, index)}
                  onKeyDown={(event) =>
                    moveRadio(
                      event,
                      availableSlots,
                      index,
                      () => false,
                      (nextSlot, nextIndex) => selectSlot(nextSlot, nextIndex),
                    )
                  }
                >
                  <span className="tabular-nums">{item}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="booking-picker-hint">請先選日期</p>
        )}
      </div>

      {allowCarField && (
        <label className="booking-field">
          <span>想看哪台車（可不填）</span>
          <input
            className="booking-input"
            type="text"
            name="booking-car"
            autoComplete="off"
            value={wantedCar}
            onChange={(event) => setWantedCar(event.target.value)}
          />
        </label>
      )}

      <label className="booking-field">
        <span>怎麼稱呼您</span>
        <input
          className="booking-input"
          type="text"
          name="booking-name"
          autoComplete="name"
          placeholder="例如 陳先生"
          value={guestName}
          onChange={(event) => setGuestName(event.target.value)}
        />
      </label>

      <label className="booking-field">
        <span>電話（可不填）</span>
        <input
          className="booking-input tabular-nums"
          type="tel"
          name="booking-phone"
          autoComplete="tel"
          inputMode="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
        />
      </label>

      <p className="booking-summary" aria-live="polite">
        {ready ? `你選了：${when}` : "請先選日期和時間"}
      </p>

      {ready && lineUrl ? (
        <a
          className="booking-line-btn"
          href={lineUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onLineClick}
        >
          <LineIcon className="booking-line-icon" />
          用 LINE 送出預約
        </a>
      ) : (
        <button type="button" className="booking-line-btn" disabled>
          <LineIcon className="booking-line-icon" />
          用 LINE 送出預約
        </button>
      )}

      <a className="booking-phone-link tabular-nums" href={`tel:${SHOP_NAP.phoneDigits}`}>
        或直接打電話 {SHOP_NAP.phone}
      </a>
      <a className="booking-phone-link" href={LINE_OA_FALLBACK_URL} target="_blank" rel="noopener noreferrer">
        打不開預約訊息時，改開 LINE 聊天
      </a>
      <p className="booking-note">送出後會打開 LINE，按送出就完成。老闆會回覆確認時間。</p>
    </section>
  );
}
