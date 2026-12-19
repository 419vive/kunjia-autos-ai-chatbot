import { useState, useMemo } from "react";
import { Phone } from "lucide-react";
import PublicPageShell from "@/components/PublicPageShell";

const LINE_OA_URL = "https://page.line.me/825oftez";

interface LoanResult {
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
}

export default function LoanCalculator() {
  const [principal, setPrincipal] = useState(500000);
  const [months, setMonths] = useState(60);
  const [rate, setRate] = useState(5.0);

  const result = useMemo<LoanResult | null>(() => {
    if (principal <= 0 || months <= 0 || rate < 0) return null;

    const monthlyRate = rate / 100 / 12;

    if (monthlyRate === 0) {
      const monthlyPayment = principal / months;
      return {
        monthlyPayment,
        totalPayment: principal,
        totalInterest: 0,
      };
    }

    const monthlyPayment = principal * monthlyRate * Math.pow(1 + monthlyRate, months)
      / (Math.pow(1 + monthlyRate, months) - 1);
    const totalPayment = monthlyPayment * months;
    const totalInterest = totalPayment - principal;

    return {
      monthlyPayment: Math.round(monthlyPayment),
      totalPayment: Math.round(totalPayment),
      totalInterest: Math.round(totalInterest),
    };
  }, [principal, months, rate]);

  return (
    <PublicPageShell
      kicker="貸款試算"
      title="二手車貸款試算"
      description="輸入車價、期數和利率，立即計算每月還款金額。實際條件依個人信用與銀行審核為準。"
      crumbs={[{ label: "首頁", href: "/" }, { label: "貸款試算" }]}
    >
      <main className="container max-w-4xl py-10">
        <div className="inner-card p-6 md:p-8">
          <h2 className="mb-6 text-2xl">貸款條件</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm font-medium">貸款金額 (元)</label>
              <input
                type="number"
                value={principal}
                onChange={(e) => setPrincipal(parseInt(e.target.value) || 0)}
                min="10000"
                step="10000"
                className="inner-field tabular-nums"
              />
              <p className="mt-1 text-xs text-muted-foreground">建議輸入車價 × 貸款成數</p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium">分期期數 (月)</label>
              <select
                value={months}
                onChange={(e) => setMonths(parseInt(e.target.value))}
                className="inner-field"
              >
                <option value={12}>12期 (1年)</option>
                <option value={24}>24期 (2年)</option>
                <option value={36}>36期 (3年)</option>
                <option value={48}>48期 (4年)</option>
                <option value={60}>60期 (5年)</option>
                <option value={72}>72期 (6年)</option>
                <option value={84}>84期 (7年)</option>
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium">年利率 (%)</label>
              <input
                type="number"
                value={rate}
                onChange={(e) => setRate(parseFloat(e.target.value) || 0)}
                min="0"
                max="20"
                step="0.1"
                className="inner-field tabular-nums"
              />
              <p className="mt-1 text-xs text-muted-foreground">請洽門市確認實際利率</p>
            </div>
          </div>
        </div>

        {result && (
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="inner-card p-6">
              <h3 className="mb-2 text-sm text-muted-foreground">每月還款金額</h3>
              <p className="text-3xl font-semibold tabular-nums text-gold">
                {result.monthlyPayment.toLocaleString("zh-TW")}
              </p>
              <p className="text-xs text-muted-foreground">新台幣 / 月</p>
            </div>
            <div className="inner-card p-6">
              <h3 className="mb-2 text-sm text-muted-foreground">總還款金額</h3>
              <p className="text-2xl font-semibold tabular-nums">
                {result.totalPayment.toLocaleString("zh-TW")}
              </p>
              <p className="text-xs text-muted-foreground">新台幣</p>
            </div>
            <div className="inner-card p-6">
              <h3 className="mb-2 text-sm text-muted-foreground">總利息支出</h3>
              <p className="text-2xl font-semibold tabular-nums">
                {result.totalInterest.toLocaleString("zh-TW")}
              </p>
              <p className="text-xs text-muted-foreground">新台幣</p>
            </div>
          </div>
        )}

        <div className="inner-card mt-8 p-6">
          <p className="text-sm leading-relaxed text-muted-foreground">
            本試算僅供參考，實際貸款條件（利率、成數、期數）依個人信用狀況及銀行審核為準。詳情請洽門市 0936-812-818 或 LINE 官方帳號。
          </p>
        </div>

        <div className="inner-card mt-8 p-6 text-center">
          <h3 className="mb-2 text-xl">想知道您的貸款方案？</h3>
          <p className="mb-6 text-sm text-muted-foreground">
            崑家汽車合作多家銀行。歡迎聯繫我們取得專屬報價。
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <a href="tel:0936812818" className="btn-detail min-h-12 px-5 tabular-nums">
              <Phone className="h-4 w-4" />
              0936-812-818
            </a>
            <a href={LINE_OA_URL} target="_blank" rel="noopener noreferrer" className="btn-line min-h-12 px-5">
              LINE 諮詢
            </a>
          </div>
        </div>

        <section className="mt-12">
          <h2 className="mb-6 text-2xl">貸款常見問題</h2>
          <div className="space-y-6">
            <div className="border-l-2 border-gold pl-4">
              <h3 className="mb-2 text-base">二手車貸款成數是多少？</h3>
              <p className="text-sm text-muted-foreground">
                一般為車價的50%-80%，依車齡和信用評分而定。詳細方案請洽門市 0936-812-818 或 LINE 官方帳號。
              </p>
            </div>
            <div className="border-l-2 border-gold pl-4">
              <h3 className="mb-2 text-base">二手車貸款最快多久核准？</h3>
              <p className="text-sm text-muted-foreground">
                崑家汽車合作銀行最快一天核准，一般1-3個工作天。詳細資訊請洽門市 0936-812-818 或 LINE 官方帳號。
              </p>
            </div>
            <div className="border-l-2 border-gold pl-4">
              <h3 className="mb-2 text-base">二手車貸款需要什麼文件？</h3>
              <p className="text-sm text-muted-foreground">
                身分證影本、近3個月薪資轉帳存摺、在職證明即可。詳細資訊請洽門市 0936-812-818 或 LINE 官方帳號。
              </p>
            </div>
            <div className="border-l-2 border-gold pl-4">
              <h3 className="mb-2 text-base">還款方式有哪些？</h3>
              <p className="text-sm text-muted-foreground">
                主要為本息攤還（每月固定金額），部分方案可選本金攤還（前期高、後期低）。詳細資訊請洽門市 0936-812-818 或 LINE 官方帳號。
              </p>
            </div>
          </div>
        </section>
      </main>
    </PublicPageShell>
  );
}
