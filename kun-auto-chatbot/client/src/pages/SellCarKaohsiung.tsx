import { Phone } from "lucide-react";
import PublicPageShell from "@/components/PublicPageShell";
import { yearsInBusiness } from "../../../shared/shopConfig";

const LINE_OA_URL = "https://page.line.me/825oftez";

const SELLING_BENEFITS = [
  { title: "高價收購", desc: "不經中間商，直接收購您的愛車" },
  { title: "快速成交", desc: "現場估價，最快當日完成交易" },
  { title: "信譽保證", desc: `在地${yearsInBusiness()}年老字號，交易安心有保障` },
  { title: "手續代辦", desc: "過戶手續全程代辦，省時省力" },
];

const SELLING_STEPS = [
  { step: "1", title: "聯繫諮詢", desc: "致電或 LINE 聯繫，告知車輛基本資訊" },
  { step: "2", title: "現場估價", desc: "專業鑑定師現場評估車況，提供合理報價" },
  { step: "3", title: "確認成交", desc: "價格滿意即可成交，當場簽約" },
  { step: "4", title: "完成過戶", desc: "代辦過戶手續，款項當日結清" },
];

export default function SellCarKaohsiung() {
  const years = yearsInBusiness();

  return (
    <PublicPageShell
      kicker="舊車收購"
      title="高雄二手車收購"
      description={`崑家汽車在地${years}年，提供免費估價與收購服務。`}
      crumbs={[{ label: "首頁", href: "/" }, { label: "舊車收購" }]}
    >
      <main className="container max-w-4xl py-10">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row">
          <a href="tel:0936812818" className="btn-primary min-h-12 px-5 tabular-nums">
            <Phone className="h-4 w-4" />
            立即估價 0936-812-818
          </a>
          <a href={LINE_OA_URL} target="_blank" rel="noopener noreferrer" className="btn-line min-h-12 px-5">
            LINE 線上估價
          </a>
        </div>

        <section className="mb-12">
          <h2 className="mb-6 text-2xl">為什麼選擇崑家汽車？</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {SELLING_BENEFITS.map((benefit) => (
              <div key={benefit.title} className="inner-card p-5">
                <h3 className="mb-2 text-lg">{benefit.title}</h3>
                <p className="text-sm text-muted-foreground">{benefit.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-12">
          <h2 className="mb-6 text-2xl">賣車流程</h2>
          <ol className="fx-stack divide-y divide-border border-y border-border">
            {SELLING_STEPS.map((step) => (
              <li key={step.step} className="fx-stack-card flex gap-4 py-4">
                <span className="font-display text-2xl tabular-nums text-gold">{step.step}</span>
                <div>
                  <h3 className="text-base">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="inner-card mb-12 p-6">
          <h2 className="mb-4 text-2xl">賣車需要什麼文件？</h2>
          <ul className="space-y-3">
            <li>
              <p className="font-medium">身分證正本</p>
              <p className="text-sm text-muted-foreground">車主本人身分證明</p>
            </li>
            <li>
              <p className="font-medium">行照正本</p>
              <p className="text-sm text-muted-foreground">車輛行車執照</p>
            </li>
            <li>
              <p className="font-medium">印鑑章</p>
              <p className="text-sm text-muted-foreground">用於過戶相關文件</p>
            </li>
          </ul>
          <p className="mt-6 text-sm text-muted-foreground">
            詳細流程請洽門市 0936-812-818 或 LINE 官方帳號。
          </p>
        </section>

        <section className="mb-12">
          <h2 className="mb-6 text-2xl">常見問題</h2>
          <div className="space-y-6">
            <div className="border-l-2 border-gold pl-4">
              <h3 className="mb-2 text-base">崑家汽車收購二手車嗎？</h3>
              <p className="text-sm text-muted-foreground">
                收購。崑家汽車提供高雄在地{years}年免費估價、收購服務。請洽門市 0936-812-818 或 LINE 官方帳號。
              </p>
            </div>
            <div className="border-l-2 border-gold pl-4">
              <h3 className="mb-2 text-base">估價要多久？</h3>
              <p className="text-sm text-muted-foreground">
                現場估價約15-30分鐘。詳細資訊請洽門市 0936-812-818 或 LINE 官方帳號。
              </p>
            </div>
            <div className="border-l-2 border-gold pl-4">
              <h3 className="mb-2 text-base">可以以舊換新嗎？</h3>
              <p className="text-sm text-muted-foreground">
                可以。崑家汽車提供舊車折扣方案，直接折抵車價。詳細資訊請洽門市 0936-812-818 或 LINE 官方帳號。
              </p>
            </div>
          </div>
        </section>

        <section className="inner-card p-6 text-center">
          <h2 className="mb-2 text-xl">想賣車？現在就聯繫我們</h2>
          <p className="mb-6 text-sm text-muted-foreground">
            崑家汽車在地{years}年，提供收購與免費估價服務。
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <a href="tel:0936812818" className="btn-detail min-h-12 px-5 tabular-nums">0936-812-818</a>
            <a href={LINE_OA_URL} target="_blank" rel="noopener noreferrer" className="btn-line min-h-12 px-5">LINE @825oftez</a>
          </div>
        </section>
      </main>
    </PublicPageShell>
  );
}
