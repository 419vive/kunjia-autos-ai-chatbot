import { useState, useMemo, useEffect } from "react";
import { Phone } from "lucide-react";
import PublicPageShell from "@/components/PublicPageShell";
import {
  LOAN_CALCULATOR_DESCRIPTION,
  LOAN_CALCULATOR_FAQS,
  LOAN_CALCULATOR_H1,
  LOAN_CALCULATOR_TITLE,
  LOAN_GSC_QUESTION,
} from "../../../shared/rankingAttackSeo";
import { SHOP_NAP } from "../../../shared/shopConfig";

const LINE_OA_URL = SHOP_NAP.lineUrl;

interface LoanResult {
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
}

export default function LoanCalculator() {
  const [principal, setPrincipal] = useState(500000);
  const [months, setMonths] = useState(60);
  const [rate, setRate] = useState(5.0);

  useEffect(() => {
    document.title = LOAN_CALCULATOR_TITLE;
  }, []);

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
      title={LOAN_CALCULATOR_H1}
      description={LOAN_CALCULATOR_DESCRIPTION}
      crumbs={[{ label: "首頁", href: "/" }, { label: "貸款試算" }]}
    >
      <main className="container max-w-4xl py-10">
        <section className="gsc-answer inner-card mb-8 p-6" id="gsc-loan-2019" data-speakable aria-labelledby="gsc-loan-2019-title">
          <h2 id="gsc-loan-2019-title" className="mb-3 text-2xl">{LOAN_GSC_QUESTION}</h2>
          <p className="text-base leading-relaxed text-muted-foreground">
            2019 年、車價大約 27 萬的二手車，通常還可以申貸，但可貸期數往往比新近車款短。本頁常見試算是 12～60 期，實際能貸幾期要一起看車齡、車價和信用，以銀行審核為準。
          </p>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            你可以先在下面的
            <a href="#loan-amount" className="underline underline-offset-4">貸款金額</a>
            、
            <a href="#loan-months" className="underline underline-offset-4">分期期數</a>
            和
            <a href="#loan-rate" className="underline underline-offset-4">年利率</a>
            試算月付，或到
            <a href="/loan-inquiry" className="underline underline-offset-4">貸款諮詢</a>
            、加
            {" "}
            <a href={LINE_OA_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">LINE {SHOP_NAP.lineId}</a>
            {" "}
            請我們幫你看。
          </p>
        </section>

        <section className="inner-card mb-8 p-6">
          <h2 className="mb-3 text-2xl">二手車可以貸幾期？</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            一般常見 12～60 期，視車齡、車價與個人信用條件而定。最高可貸期數、貸款成數與月付金額可先用下方試算，實際條件以銀行審核為準。崑家汽車提供高雄免費貸款評估。
          </p>
        </section>

        <div className="inner-card p-6 md:p-8" id="loan-inputs">
          <h2 className="mb-6 text-2xl">貸款條件</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm font-medium" htmlFor="loan-amount">貸款金額 (元)</label>
              <input
                id="loan-amount"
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
              <label className="mb-2 block text-sm font-medium" htmlFor="loan-months">分期期數 (月)</label>
              <select
                id="loan-months"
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
              <label className="mb-2 block text-sm font-medium" htmlFor="loan-rate">年利率 (%)</label>
              <input
                id="loan-rate"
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
            {LOAN_CALCULATOR_FAQS.map((item) => (
              <div key={item.q} className="border-l-2 border-gold pl-4">
                <h3 className="mb-2 text-base">{item.q}</h3>
                <p className="text-sm text-muted-foreground">{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </PublicPageShell>
  );
}
