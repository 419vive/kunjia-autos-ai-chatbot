import { Phone } from "lucide-react";
import PublicPageShell from "@/components/PublicPageShell";
import { yearsInBusiness } from "../../../shared/shopConfig";

const LINE_OA_URL = "https://page.line.me/825oftez";

const GUARANTEES = [
  { title: "全車第三方認證", desc: "所有車輛皆通過獨立第三方機構認證，可現場索取書面認證報告" },
  { title: "實車實價", desc: "車價透明、不二價，標示價格即為實際售價" },
  { title: "保證里程", desc: "里程數真實可查，杜絕調表車" },
  { title: "1年保固", desc: "提供1年保固服務，購車更安心" },
];

export default function Guarantee() {
  const years = yearsInBusiness();

  return (
    <PublicPageShell
      kicker="購車保障"
      title="購車保障"
      description={`崑家汽車在地${years}年。全車第三方認證、實車實價、保證里程、1年保固。`}
      crumbs={[{ label: "首頁", href: "/" }, { label: "購車保障" }]}
    >
      <main className="container max-w-4xl py-10">
        <section className="mb-12">
          <h2 className="mb-6 text-2xl">四大購車保障</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {GUARANTEES.map((item) => (
              <div key={item.title} className="inner-card p-5">
                <h3 className="mb-2 text-lg">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="inner-card mb-12 p-6 md:p-8">
          <h2 className="mb-4 text-2xl">什麼是第三方認證？</h2>
          <p className="mb-6 text-sm leading-relaxed text-muted-foreground">
            第三方認證是由獨立專業機構（非賣方、非買方）對車輛進行全面檢查，出具書面報告。這是目前最有效保障買家權益的方式。
          </p>
          <h3 className="mb-4 text-base">認證檢查項目</h3>
          <ul className="grid gap-2 sm:grid-cols-2">
            {["引擎與傳動系統", "底盤與車架結構", "電子系統", "車身鈑金（事故修復痕跡）", "里程數真偽", "液體滲漏狀況"].map((item) => (
              <li key={item} className="border-b border-border py-2 text-sm">{item}</li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-muted-foreground">
            崑家汽車所有在售車輛均已通過第三方認證，買家可在看車時直接索取認證報告。
          </p>
        </section>

        <section className="mb-12">
          <h2 className="mb-6 text-2xl">常見問題</h2>
          <div className="space-y-6">
            <div className="border-l-2 border-gold pl-4">
              <h3 className="mb-2 text-base">崑家汽車有什麼保障？</h3>
              <p className="text-sm text-muted-foreground">
                全車第三方認證、實車實價、保證里程、1年保固。詳細保固條款請洽門市 0936-812-818 或 LINE 官方帳號。
              </p>
            </div>
            <div className="border-l-2 border-gold pl-4">
              <h3 className="mb-2 text-base">保固範圍包含哪些？</h3>
              <p className="text-sm text-muted-foreground">
                詳細保固條款請洽門市 0936-812-818 或 LINE 官方帳號。
              </p>
            </div>
            <div className="border-l-2 border-gold pl-4">
              <h3 className="mb-2 text-base">可以自己帶驗車師傅來嗎？</h3>
              <p className="text-sm text-muted-foreground">
                非常歡迎。崑家汽車對每台車的車況都有信心，歡迎攜帶驗車師傅到場檢查。
              </p>
            </div>
          </div>
        </section>

        <section className="inner-card p-6 text-center">
          <h2 className="mb-2 text-xl">想了解更多保障細節？</h2>
          <p className="mb-6 text-sm text-muted-foreground">詳細保固條款請洽門市或 LINE 官方帳號</p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <a href="tel:0936812818" className="btn-detail min-h-12 px-5 tabular-nums">
              <Phone className="h-4 w-4" />
              0936-812-818
            </a>
            <a href={LINE_OA_URL} target="_blank" rel="noopener noreferrer" className="btn-line min-h-12 px-5">
              LINE @825oftez
            </a>
          </div>
        </section>
      </main>
    </PublicPageShell>
  );
}
