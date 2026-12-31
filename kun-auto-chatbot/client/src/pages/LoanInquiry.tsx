import { useState, useMemo, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Car, Phone, CheckCircle2, X } from "lucide-react";
import { useFormAutosave } from "@/hooks/useFormAutosave";
import { trackLoanSubmit } from "@/lib/pixels";
import PublicPageShell from "@/components/PublicPageShell";
import SubmitStatusButton, { type SubmitPhase } from "@/components/SubmitStatusButton";
import { allowUiMotion } from "@/lib/motionPolicy";

type FormData = {
  customerName: string;
  phone: string;
  gender: string;
  age: string;
  hasLicense: string;
  employmentType: string;
  employmentDuration: string;
  hasInsurance: string;
  previousLoans: string[];
  purchaseMethod: string;
  notes: string;
};

const initialForm: FormData = {
  customerName: "",
  phone: "",
  gender: "",
  age: "",
  hasLicense: "",
  employmentType: "",
  employmentDuration: "",
  hasInsurance: "",
  previousLoans: [],
  purchaseMethod: "",
  notes: "",
};

function RadioGroup({
  label,
  name,
  options,
  value,
  onChange,
  required,
}: {
  label: string;
  name: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-foreground">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </legend>
      <div className="space-y-1.5">
        {options.map((opt) => (
          <label key={opt} className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="radio"
              name={name}
              value={opt}
              checked={value === opt}
              onChange={() => onChange(opt)}
              className="h-4 w-4 accent-primary"
            />
            <span className="text-sm">{opt}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function CheckboxGroup({
  label,
  name,
  options,
  value,
  onChange,
}: {
  label: string;
  name: string;
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const toggle = (opt: string) => {
    if (value.includes(opt)) {
      onChange(value.filter((v) => v !== opt));
    } else {
      onChange([...value, opt]);
    }
  };
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-foreground">{label}</legend>
      <div className="space-y-1.5">
        {options.map((opt) => (
          <label key={opt} className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              name={name}
              value={opt}
              checked={value.includes(opt)}
              onChange={() => toggle(opt)}
              className="h-4 w-4 accent-primary"
            />
            <span className="text-sm">{opt}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function LoanInquiry() {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const vehicleId = params.get("vehicleId");
  const vehicleName = params.get("vehicle") || "";

  const [form, setForm] = useState<FormData>(initialForm);
  const [submitted, setSubmitted] = useState(false);
  const [phase, setPhase] = useState<SubmitPhase>("idle");
  const [showRestoreBanner, setShowRestoreBanner] = useState(false);

  // Auto-save form data to sessionStorage
  const autosaveData = useMemo(() => ({
    ...form,
    vehicleId: vehicleId || "",
    vehicleName,
  }), [form, vehicleId, vehicleName]);

  const { restoredData, clearDraft } = useFormAutosave("kunjia_loan_draft", autosaveData);

  // Restore draft on mount
  useEffect(() => {
    if (restoredData) {
      const { vehicleId: _vid, vehicleName: _vn, ...formFields } = restoredData as Record<string, unknown>;
      const restored: Partial<FormData> = {};
      for (const key of Object.keys(initialForm) as (keyof FormData)[]) {
        if (formFields[key] !== undefined && formFields[key] !== null && formFields[key] !== "") {
          if (key === "previousLoans") {
            const raw = formFields[key];
            if (Array.isArray(raw)) {
              restored[key] = raw as string[];
            } else if (typeof raw === "string" && raw.length > 0) {
              restored[key] = raw.split(",").map((s) => s.trim()).filter(Boolean);
            }
          } else {
            restored[key] = formFields[key] as string;
          }
        }
      }
      if (Object.keys(restored).length > 0) {
        setForm((prev) => ({ ...prev, ...restored }));
        setShowRestoreBanner(true);
      }
    }
  }, [restoredData]);

  const mutation = trpc.loan.submit.useMutation({
    onSuccess: () => {
      clearDraft();
      trackLoanSubmit(vehicleName || undefined);
      setPhase("sent");
      window.setTimeout(() => setSubmitted(true), allowUiMotion() ? 320 : 0);
    },
    onError: () => {
      setPhase("idle");
    },
  });

  const update = (field: keyof FormData) => (value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // Validate phone: Taiwan mobile (09xxxxxxxx) or LINE ID (any non-empty string)
  const isPhoneValid = (phone: string): boolean => {
    const cleaned = phone.replace(/[\s\-]/g, "");
    // Accept Taiwan mobile format or LINE ID (at least 3 chars)
    return /^09\d{8}$/.test(cleaned) || cleaned.length >= 3;
  };

  const [phoneError, setPhoneError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phase === "sent" || mutation.isPending) return;
    if (!form.customerName || !form.phone) return;
    if (!isPhoneValid(form.phone)) {
      setPhoneError("請輸入正確的手機號碼（09開頭10碼）或 LINE ID");
      return;
    }
    setPhoneError("");
    setPhase("sending");
    mutation.mutate({
      vehicleId: vehicleId ? Number(vehicleId) : undefined,
      vehicleName: vehicleName || undefined,
      ...form,
      previousLoans: form.previousLoans.join(","),
    });
  };

  if (submitted) {
    return (
      <PublicPageShell
        kicker="貸款評估"
        title="已收到您的貸款諮詢"
        description="我們會盡快與您聯繫，為您提供適合的貸款方案。"
        crumbs={[{ label: "首頁", href: "/" }, { label: "貸款評估" }]}
      >
        <div className="container mx-auto max-w-lg py-10">
          <div className="inner-card space-y-4 p-6 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-gold" />
            {vehicleName && (
              <p className="text-sm font-medium">詢問車輛：{vehicleName}</p>
            )}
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
      kicker="貸款評估"
      title="貸款利率評估表"
      description="填寫以下資料，我們會盡快為您評估貸款方案。"
      crumbs={[{ label: "首頁", href: "/" }, { label: "貸款評估" }]}
    >
      <div className="container mx-auto max-w-lg py-8">
        {vehicleName && (
          <div className="mb-4 inline-flex items-center gap-1.5 border border-border px-3 py-1 text-sm">
            <Car className="h-3.5 w-3.5" />
            {vehicleName}
          </div>
        )}

        <div className="mb-6 flex flex-wrap justify-center gap-4 border border-border px-4 py-3 text-sm text-muted-foreground">
          <span>資料保密</span>
          <span>免費評估</span>
          <span>快速回覆</span>
        </div>

        {showRestoreBanner && (
          <div className="mb-4 flex items-center justify-between border border-border bg-card px-4 py-2.5 text-sm">
            <span>已恢復上次填寫的資料</span>
            <button
              type="button"
              onClick={() => setShowRestoreBanner(false)}
              className="ml-2 p-0.5"
              aria-label="關閉"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name */}
          <div>
            <label className="text-sm font-medium">
              您的姓名 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.customerName}
              onChange={(e) => update("customerName")(e.target.value)}
              placeholder="請輸入您的姓名"
              className="inner-field mt-1"
            />
          </div>

          {/* Phone */}
          <div>
            <label className="text-sm font-medium">
              聯繫電話 / LINE <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => update("phone")(e.target.value)}
              placeholder="手機號碼或 LINE ID"
              className={`inner-field mt-1 ${phoneError ? "border-destructive" : ""}`}
            />
            {phoneError && <p className="text-xs text-red-500 mt-1">{phoneError}</p>}
          </div>

          {/* Gender */}
          <RadioGroup
            label="您的性別"
            name="gender"
            options={["男", "女"]}
            value={form.gender}
            onChange={update("gender")}
          />

          {/* Age */}
          <div>
            <label className="text-sm font-medium">您的年紀</label>
            <input
              type="text"
              value={form.age}
              onChange={(e) => update("age")(e.target.value)}
              placeholder="例如：28"
              className="inner-field mt-1 tabular-nums"
            />
          </div>

          {/* License */}
          <RadioGroup
            label="是否有汽車駕照"
            name="hasLicense"
            options={["有", "沒有"]}
            value={form.hasLicense}
            onChange={update("hasLicense")}
          />

          {/* Employment */}
          <RadioGroup
            label="目前的工作是否有勞工保險或是薪資轉帳"
            name="employmentType"
            options={["有勞保, 有薪轉", "有勞保, 領現金", "無勞保, 領現金"]}
            value={form.employmentType}
            onChange={update("employmentType")}
          />

          {/* Work duration */}
          <div>
            <label className="text-sm font-medium">
              請問您目前有工作嗎？工作多長時間了？
            </label>
            <input
              type="text"
              value={form.employmentDuration}
              onChange={(e) => update("employmentDuration")(e.target.value)}
              placeholder="例如：目前在XX公司，做了3年"
              className="inner-field mt-1"
            />
          </div>

          {/* Previous loans */}
          <CheckboxGroup
            label="名下目前有沒有貸款？（可複選）"
            name="previousLoans"
            options={["房貸", "信貸", "車貸", "沒有"]}
            value={form.previousLoans}
            onChange={(v) => setForm((prev) => ({ ...prev, previousLoans: v }))}
          />

          {/* Purchase method */}
          <RadioGroup
            label="請問您要如何購車"
            name="purchaseMethod"
            options={["現金購買", "有頭款其餘貸款", "全額貸", "超貸拿現金", "私分購車"]}
            value={form.purchaseMethod}
            onChange={update("purchaseMethod")}
            required
          />

          {/* Info box */}
          <div className="inner-card space-y-1 p-3 text-sm text-muted-foreground">
            <p>確定車款才會做後續處理</p>
            <p>信用瑕疵、信用小白也可以評估看看。有評估有機會</p>
            <p>除了銀行還有配合其他管道</p>
          </div>

          {/* Notes */}
          <div>
            <label className="text-sm font-medium">其他備註</label>
            <textarea
              value={form.notes}
              onChange={(e) => update("notes")(e.target.value)}
              placeholder="有什麼想補充的都可以寫在這裡..."
              rows={3}
              className="inner-field mt-1 resize-none"
            />
          </div>

          {/* Submit */}
          <SubmitStatusButton
            idleLabel="送出貸款評估申請"
            phase={mutation.isPending ? "sending" : phase}
            disabled={!form.customerName || !form.phone}
          />

          {mutation.isError && (
            <p className="text-center text-sm text-red-500" role="alert">
              提交失敗，請稍後再試或直接撥打 0936-812-818
            </p>
          )}

          <p className="text-center text-xs text-muted-foreground">
            此表單僅供線上貸款評估使用。
          </p>
        </form>
      </div>
    </PublicPageShell>
  );
}
