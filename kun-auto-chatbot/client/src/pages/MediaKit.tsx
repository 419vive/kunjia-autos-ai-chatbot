import { MapPin } from "lucide-react";
import PublicPageShell from "@/components/PublicPageShell";
import { FOUNDING_YEAR, yearsInBusiness } from "../../../shared/shopConfig";

export default function MediaKit() {
  const years = yearsInBusiness();
  return (
    <PublicPageShell
      kicker="媒體與合作"
      title="媒體報導與合作夥伴"
      description="崑家汽車歡迎媒體報導、新聞媒體合作與商業夥伴洽詢。"
      crumbs={[{ label: "首頁", href: "/" }, { label: "媒體與合作" }]}
    >
      <main className="container py-10 md:py-14">
        <div className="mx-auto max-w-4xl space-y-12">
          <section className="inner-card p-6 md:p-8">
            <h2 className="mb-4 text-2xl">崑家汽車介紹</h2>
            <dl className="spec-table">
              <tbody>
                <tr><th>公司名稱</th><td>崑家汽車 KUN MOTORS</td></tr>
                <tr><th>營業項目</th><td>二手車買賣、汽車貸款媒合、車輛認證代辦、過戶服務</td></tr>
                <tr><th>成立年份</th><td className="tabular-nums">{FOUNDING_YEAR}年</td></tr>
                <tr><th>總部位置</th><td>高雄市三民區大順二路269號（肯德基斜對面）</td></tr>
                <tr><th>聯絡電話</th><td><a href="tel:0936812818" className="tabular-nums hover:text-gold">0936-812-818</a></td></tr>
                <tr><th>營業時間</th><td>每日 09:30–20:00</td></tr>
                <tr><th>LINE</th><td>@825oftez</td></tr>
              </tbody>
            </dl>
            <div className="mt-6 border-t border-border pt-6">
              <h3 className="mb-3 text-base">公司願景</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                成為南部最值得信賴的二手車服務平台，透過透明定價、全車第三方認證、專業貸款團隊，讓每位客人都能安心購車。我們堅守正派經營的原則，從不為了短期利益而犧牲長期信譽。崑家汽車自{FOUNDING_YEAR}年在高雄經營至今已{years}年。
              </p>
            </div>
          </section>

          <section>
            <h2 className="mb-6 text-2xl">崑家汽車一覽</h2>
            <dl className="spec-table inner-card px-5">
              <tbody>
                <tr><th>在地經營</th><td className="tabular-nums">{years}年</td></tr>
                <tr><th>服務範圍</th><td>高雄、台南、屏東、嘉義、台中</td></tr>
                <tr><th>車況認證</th><td>全車第三方認證</td></tr>
                <tr><th>交車時間</th><td>最快3小時</td></tr>
              </tbody>
            </dl>
          </section>

          <section>
            <h2 className="mb-4 flex items-center gap-2 text-2xl">
              <MapPin className="h-5 w-5 text-gold" />
              服務範圍
            </h2>
            <p className="mb-6 text-sm text-muted-foreground">
              崑家汽車雖然總店位於高雄三民區，但服務範圍涵蓋南部五大縣市：
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { area: "高雄市", desc: "總店所在地" },
                { area: "台南市", desc: "全城市服務" },
                { area: "屏東縣", desc: "全城市服務" },
                { area: "嘉義市", desc: "全城市服務" },
                { area: "台中市", desc: "南投以南" },
              ].map((item) => (
                <div key={item.area} className="inner-card p-4">
                  <div className="font-display text-base">{item.area}</div>
                  <div className="text-sm text-muted-foreground">{item.desc}</div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-6 text-2xl">核心競爭優勢</h2>
            <ul className="divide-y divide-border border-y border-border">
              {[
                `${years}年在地信譽與口碑`,
                "全車獨立第三方認證",
                "實車實價、透明定價",
                "貸款團隊、多家銀行合作",
                "最快3小時交車",
                "外縣市免費接駕服務",
                "過戶完全代辦、無額外手續費",
                "歡迎自行攜帶驗車師傅",
              ].map((item) => (
                <li key={item} className="py-3 text-sm">{item}</li>
              ))}
            </ul>
          </section>

          <section className="inner-card p-6 md:p-8">
            <h2 className="mb-4 text-2xl">品牌資產</h2>
            <div className="space-y-6">
              <div>
                <h3 className="mb-3 text-base">官方標識</h3>
                <div className="border border-border bg-background p-6 text-center">
                  <div className="font-display text-4xl text-gold">KUN MOTORS</div>
                  <p className="mt-2 text-xs text-muted-foreground">崑家汽車官方標識</p>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  報導或推薦時可使用上述標識。高清Logo文件可透過聯絡我們申請。
                </p>
              </div>
              <div>
                <h3 className="mb-3 text-base">品牌配色</h3>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <div className="mb-2 h-20 border border-border bg-background" />
                    <p className="text-xs text-muted-foreground">暖紙底 背景</p>
                  </div>
                  <div>
                    <div className="mb-2 h-20 bg-foreground" />
                    <p className="text-xs text-muted-foreground">炭黑 主文字與按鈕</p>
                  </div>
                  <div>
                    <div className="mb-2 h-20 bg-gold" />
                    <p className="text-xs text-muted-foreground">青銅金 售價與點綴</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="inner-card p-6 md:p-8">
            <h2 className="mb-4 text-2xl">合作夥伴洽詢</h2>
            <p className="mb-6 text-sm text-muted-foreground">
              崑家汽車歡迎以下類型的媒體及商業合作：
            </p>
            <div className="space-y-4">
              {[
                { title: "新聞媒體", desc: "報紙、廣播、電視、新聞網站、汽車雜誌等媒體，歡迎採訪、報導或邀請評論。" },
                { title: "內容創作者", desc: "YouTube、部落格、Podcast、社群媒體等創作者，可洽詢合作及贊助機會。" },
                { title: "汽車及金融服務平台", desc: "二手車資訊平台、貸款媒合平台、汽車保險代理等，歡迎討論合作事宜。" },
                { title: "企業聯盟", desc: "汽車相關企業聯盟、商會、同業組織等，歡迎洽詢會員合作及資源分享。" },
              ].map((item) => (
                <div key={item.title} className="border-l-2 border-gold pl-4">
                  <h3 className="mb-1 text-sm">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="inner-card p-6 md:p-8">
            <h2 className="mb-6 text-2xl">媒體聯絡資訊</h2>
            <div className="grid gap-8 sm:grid-cols-2">
              <div>
                <h3 className="mb-3 text-sm">聯絡方式</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>公司：崑家汽車 KUN MOTORS</li>
                  <li>地址：高雄市三民區大順二路269號</li>
                  <li>電話：<a href="tel:0936812818" className="tabular-nums text-foreground hover:text-gold">0936-812-818</a></li>
                  <li>LINE：@825oftez</li>
                </ul>
              </div>
              <div>
                <h3 className="mb-3 text-sm">營業資訊</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="tabular-nums">成立年份：{FOUNDING_YEAR}年</li>
                  <li className="tabular-nums">經營年數：{years}年</li>
                  <li>營業時間：每日 09:30–20:00</li>
                  <li>服務地區：高雄、台南、屏東、嘉義、台中</li>
                </ul>
              </div>
            </div>
            <div className="mt-8 border-t border-border pt-8">
              <p className="mb-4 text-sm text-muted-foreground">
                感謝媒體朋友的關注與報導。歡迎蒞臨總店訪問，深入了解崑家汽車的運營模式與服務流程。
              </p>
              <a href="https://page.line.me/825oftez" target="_blank" rel="noopener noreferrer" className="btn-line min-h-12 px-5">
                LINE 聯絡我們
              </a>
            </div>
          </section>
        </div>
      </main>
    </PublicPageShell>
  );
}
