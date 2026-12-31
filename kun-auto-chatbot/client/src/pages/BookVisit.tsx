import { useState, useMemo, useCallback, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Car, Phone, MapPin, Clock, CheckCircle2, Check, AlertCircle, X } from "lucide-react";
import { useFormAutosave } from "@/hooks/useFormAutosave";
import { trackAppointmentSubmit } from "@/lib/pixels";
import PublicPageShell from "@/components/PublicPageShell";
import SubmitStatusButton, { type SubmitPhase } from "@/components/SubmitStatusButton";
import { allowUiMotion } from "@/lib/motionPolicy";

type TimeMode = "flexible" | "specific";

export default function BookVisit() {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const vehicleId = params.get("vehicleId");
  const vehicleName = params.get("vehicle") || "";

  const [timeMode, setTimeMode] = useState<TimeMode>(params.get("date") ? "specific" : "specific");
  const [preferredDate, setPreferredDate] = useState(params.get("date") || "");
  const [amPm, setAmPm] = useState<"" | "AM" | "PM">(() => {
    const t = params.get("time");
    if (!t) return "";
    const hour = parseInt(t.split(":")[0]);
    return hour < 12 ? "AM" : "PM";
  });
  const [specificTime, setSpecificTime] = useState(params.get("time") || "");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [interestedVehicle, setInterestedVehicle] = useState(vehicleName || "");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [phase, setPhase] = useState<SubmitPhase>("idle");
  const [showRestoreBanner, setShowRestoreBanner] = useState(false);

  // Auto-save form data to sessionStorage
  const formData = useMemo(() => ({
    timeMode, preferredDate, amPm, specificTime,
    customerName, phone, interestedVehicle, notes,
    vehicleId: vehicleId || "", vehicleName,
  }), [timeMode, preferredDate, amPm, specificTime, customerName, phone, interestedVehicle, notes, vehicleId, vehicleName]);

  const { restoredData, clearDraft, hasDraft } = useFormAutosave("kunjia_bookvisit_draft", formData);

  // Restore draft on mount
  useEffect(() => {
    if (restoredData) {
      if (restoredData.customerName) setCustomerName(restoredData.customerName as string);
      if (restoredData.phone) setPhone(restoredData.phone as string);
      if (restoredData.interestedVehicle) setInterestedVehicle(restoredData.interestedVehicle as string);
      if (restoredData.notes) setNotes(restoredData.notes as string);
      if (restoredData.timeMode) setTimeMode(restoredData.timeMode as TimeMode);
      if (restoredData.preferredDate) setPreferredDate(restoredData.preferredDate as string);
      if (restoredData.amPm) setAmPm(restoredData.amPm as "" | "AM" | "PM");
      if (restoredData.specificTime) setSpecificTime(restoredData.specificTime as string);
      setShowRestoreBanner(true);
    }
  }, [restoredData]);

  // Inline validation state
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const markTouched = useCallback((field: string) => setTouched((t) => ({ ...t, [field]: true })), []);

  const phoneValid = /^09\d{8}$/.test(phone.replace(/[\s-]/g, ""));
  const nameValid = customerName.trim().length >= 2;

  const mutation = trpc.appointment.submit.useMutation({
    onSuccess: () => {
      clearDraft();
      trackAppointmentSubmit(vehicleName || interestedVehicle || undefined);
      setPhase("sent");
      window.setTimeout(() => setSubmitted(true), allowUiMotion() ? 320 : 0);
    },
    onError: () => {
      setPhase("idle");
    },
  });

  // Build today's date string for min attribute
  const today = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phase === "sent" || mutation.isPending) return;
    if (!customerName || !phone) return;

    const preferredTime = timeMode === "specific"
      ? [amPm, specificTime].filter(Boolean).join(" ")
      : "";

    setPhase("sending");
    mutation.mutate({
      vehicleId: vehicleId ? Number(vehicleId) : undefined,
      vehicleName: interestedVehicle || vehicleName || undefined,
      customerName,
      phone,
      preferredDate: timeMode === "specific" ? preferredDate : undefined,
      preferredTime: preferredTime || undefined,
      timeFlexible: timeMode === "flexible" ? "yes" : "no",
      notes: notes || undefined,
    });
  };

  if (submitted) {
    return (
      <PublicPageShell
        kicker="預約賞車"
        title="預約成功"
        description="賴先生會盡快與您確認看車時間。"
        crumbs={[{ label: "首頁", href: "/" }, { label: "預約看車" }]}
      >
        <div className="container mx-auto max-w-lg py-10">
          <div className="inner-card space-y-4 p-6 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-gold" />
            {vehicleName && (
              <p className="text-sm font-medium text-foreground">預約車輛：{vehicleName}</p>
            )}
            <div className="space-y-2 border border-border p-4 text-left">
              <p className="text-sm font-semibold text-foreground">接下來會發生什麼？</p>
              <ol className="list-none space-y-1.5 text-sm text-muted-foreground">
                <li>1. 賴先生會在 1 小時內電話確認時間</li>
                <li>2. 我們幫您保留看車位置</li>
                <li>3. 看車當天帶身分證即可</li>
              </ol>
              <p className="pt-1 text-sm font-medium text-foreground">來看車不需要付任何費用</p>
            </div>
            <a href="tel:0936812818" className="btn-primary min-h-12 w-full">
              <Phone className="h-4 w-4" />
              直接撥打 0936-812-818
            </a>
            <a href="https://page.line.me/825oftez" target="_blank" rel="noopener noreferrer" className="btn-line min-h-12 w-full">
              LINE 聯繫我們
            </a>
            <a href="/" className="block pt-2 text-center text-sm text-muted-foreground hover:text-foreground">
              返回首頁看更多車輛
            </a>
          </div>
        </div>
      </PublicPageShell>
    );
  }

  return (
    <PublicPageShell
      kicker="預約賞車"
      title="預約看車"
      description="預約到店看車，核實車輛在店。每日 09:30–20:00。"
      crumbs={[{ label: "首頁", href: "/" }, { label: "預約看車" }]}
    >
      <div className="container mx-auto max-w-lg py-8">
        <div className="inner-card mb-6 p-4">
          <p className="font-display text-base">崑家汽車</p>
          <div className="mt-1.5 flex items-start gap-1.5 text-sm text-muted-foreground">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
            <span>高雄市三民區大順二路269號</span>
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Clock className="h-4 w-4 shrink-0" />
            <span>每日 09:30–20:00</span>
          </div>
          {vehicleName && (
            <div className="mt-3 inline-flex items-center gap-1.5 border border-border px-3 py-1 text-sm font-medium">
              <Car className="h-3.5 w-3.5" />
              {vehicleName}
            </div>
          )}
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-center gap-4 border border-border px-4 py-3 text-sm text-muted-foreground">
          <span>資料保密</span>
          <span>1小時內回電</span>
          <span>看車完全免費</span>
        </div>

        {showRestoreBanner && (
          <div className="mb-4 flex items-center justify-between border border-border bg-card px-4 py-2.5 text-sm">
            <span>已恢復上次填寫的資料</span>
            <button
              type="button"
              onClick={() => setShowRestoreBanner(false)}
              className="ml-2 p-0.5 rounded hover:bg-blue-100 transition-colors"
              aria-label="關閉"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Flexible time checkbox shortcut */}
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={timeMode === "flexible"}
              onChange={(e) => setTimeMode(e.target.checked ? "flexible" : "specific")}
              className="h-4 w-4 rounded-[var(--radius)] border-border text-primary accent-primary"
            />
            <span className="text-sm font-medium">我時間彈性，請電話聯絡安排</span>
          </label>

          {/* Time mode selector — only shown when not flexible */}
          {timeMode === "specific" && <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setTimeMode("flexible")}
              className="border border-border p-4 text-center transition-all hover:border-foreground/30"
            >
              <div className="mx-auto mb-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-muted-foreground/30">
              </div>
              <p className="text-sm font-medium">暫不確定時間</p>
            </button>
            <button
              type="button"
              onClick={() => setTimeMode("specific")}
              className={`border p-4 text-center transition-all ${
                timeMode === "specific"
                  ? "border-foreground bg-card"
                  : "border-border hover:border-foreground/30"
              }`}
            >
              <div className={`mx-auto mb-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                timeMode === "specific" ? "border-primary bg-primary" : "border-muted-foreground/30"
              }`}>
                {timeMode === "specific" && (
                  <div className="h-2 w-2 rounded-full bg-white" />
                )}
              </div>
              <p className="text-sm font-medium">選擇到店時間</p>
            </button>
          </div>}

          {/* Specific time fields — shown only when "選擇到店時間" is selected */}
          {timeMode === "specific" && (
            <div className="inner-card space-y-4 p-4">
              {/* Date picker */}
              <div>
                <label className="text-sm font-medium">選擇日期</label>
                <input
                  type="date"
                  value={preferredDate}
                  min={today}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="inner-field mt-1"
                />
              </div>

              {/* AM / PM selector */}
              <div>
                <label className="text-sm font-medium">上午 / 下午</label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => setAmPm("AM")}
                    className={`min-h-11 border py-3 text-sm font-medium transition-all ${
                      amPm === "AM"
                        ? "border-foreground bg-primary text-primary-foreground"
                        : "border-border bg-card hover:border-foreground/30"
                    }`}
                  >
                    上午 (AM)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAmPm("PM")}
                    className={`min-h-11 border py-3 text-sm font-medium transition-all ${
                      amPm === "PM"
                        ? "border-foreground bg-primary text-primary-foreground"
                        : "border-border bg-card hover:border-foreground/30"
                    }`}
                  >
                    下午 (PM)
                  </button>
                </div>
              </div>

              {/* Specific time input — only after AM/PM selection */}
              {amPm && (
                <div>
                  <label className="text-sm font-medium">
                    請輸入預約時間
                  </label>
                  <p className="text-xs text-muted-foreground mt-0.5 mb-1">
                    例如：{amPm === "AM" ? "10:00、10:30" : "14:00、15:30"}
                  </p>
                  <input
                    type="text"
                    value={specificTime}
                    onChange={(e) => setSpecificTime(e.target.value)}
                    placeholder={amPm === "AM" ? "例如 10:00" : "例如 14:00"}
                    className="inner-field"
                  />
                </div>
              )}
            </div>
          )}

          {/* Customer name — with inline validation */}
          <div>
            <label className="text-sm font-medium">
              您的姓名 <span className="text-red-500">*</span>
            </label>
            <div className="relative mt-1">
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                onBlur={() => markTouched("name")}
                placeholder="請輸入您的姓名"
                className={`inner-field pr-10 ${
                  touched.name && !nameValid ? "border-destructive" : ""
                }`}
              />
              {touched.name && (
                <span className={`absolute right-3 top-1/2 -translate-y-1/2 transition-all duration-300 ${nameValid ? "text-green-500 scale-100" : "text-red-400 scale-100"}`}>
                  {nameValid ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                </span>
              )}
            </div>
            {touched.name && !nameValid && (
              <p className="mt-1 text-xs text-red-500 animate-in slide-in-from-top-1 duration-200">請輸入至少 2 個字的姓名</p>
            )}
          </div>

          {/* Phone — with inline validation + formatting hint */}
          <div>
            <label className="text-sm font-medium">
              行動電話 <span className="text-red-500">*</span>
            </label>
            <div className="relative mt-1">
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                onBlur={() => markTouched("phone")}
                placeholder="0912-345-678"
                className={`inner-field pr-10 ${
                  touched.phone && !phoneValid && phone.length > 0 ? "border-destructive" : ""
                }`}
              />
              {(touched.phone || phone.length > 3) && (
                <span className={`absolute right-3 top-1/2 -translate-y-1/2 transition-all duration-300 ${phoneValid ? "text-green-500 scale-100" : phone.length > 3 ? "text-red-400 scale-100" : "opacity-0 scale-75"}`}>
                  {phoneValid ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                </span>
              )}
            </div>
            {touched.phone && !phoneValid && phone.length > 0 && (
              <p className="mt-1 text-xs text-red-500 animate-in slide-in-from-top-1 duration-200">請輸入有效的手機號碼（09 開頭，共 10 碼）</p>
            )}
          </div>

          {/* Interested Vehicle */}
          <div>
            <label className="text-sm font-medium">想看的車</label>
            <input
              type="text"
              value={interestedVehicle}
              onChange={(e) => setInterestedVehicle(e.target.value)}
              placeholder="例如：BMW X1、Toyota Camry"
              className="inner-field mt-1"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="text-sm font-medium">備註（選填）</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="有什麼特別需求可以寫在這裡..."
              rows={2}
              className="inner-field mt-1 resize-none"
            />
          </div>

          {/* Submit */}
          <SubmitStatusButton
            idleLabel="確認預約，等待回電"
            phase={mutation.isPending ? "sending" : phase}
            disabled={!nameValid || !phoneValid}
          />

          {mutation.isError && (
            <p className="text-center text-sm text-red-500" role="alert">
              提交失敗，請稍後再試或直接撥打 0936-812-818
            </p>
          )}
        </form>
      </div>
    </PublicPageShell>
  );
}
