import { MapPin, Clock } from "lucide-react";
import PublicPageShell from "@/components/PublicPageShell";
import { yearsInBusiness } from "../../../shared/shopConfig";

export default function AboutUs() {
  const years = yearsInBusiness();
  return (
    <PublicPageShell
      kicker="關於我們"
      title="關於崑家汽車"
      description={`高雄在地${years}年二手車經銷商，以正派經營、透明定價、專業服務聞名於高雄及南部。`}
      crumbs={[{ label: "首頁", href: "/" }, { label: "關於我們" }]}
    >
      <main className="container py-10 md:py-14">
        <div className="mx-auto max-w-4xl space-y-12">
          <section>
            <h2 className="mb-4 text-2xl">崑家汽車的故事</h2>
            <p className="fx-reveal mb-4 text-base leading-relaxed">
              崑家汽車成立於1986年，至今已在高雄扎根{years}年。我們從最初的小規模二手車買賣，逐步成長為高雄三民區大順二路上的知名車行。
            </p>
            <p className="fx-reveal text-base leading-relaxed">
              {years}年的經營中，我們見證了台灣汽車市場的演變，也承諾始終如一地提供正派、透明的服務。崑家汽車以實在價格和誠心待客闖出口碑，成為許多高雄人、甚至台南、屏東、嘉義、台中客人的信任選擇。
            </p>
          </section>

          <section>
            <h2 className="mb-6 text-2xl">我們的核心價值</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { title: "正派經營", desc: "不誇大不隱瞞，每台車的里程、車況、歷史完全透明。買來不滿意也沒關係，我們歡迎任何驗車師傅到場檢查。" },
                { title: "全車第三方認證", desc: "與獨立認證機構合作，每台車都有書面認證報告。認證費用已包含在整備成本內，買家無須額外負擔。" },
                { title: "實車實價", desc: "標價就是成交價，無隱藏費用。合理議價空間約3%-5%，讓您買得放心。" },
                { title: "高效交車", desc: "最快3小時即可完成過戶及交車手續。我們提供一站式服務，讓您當天就能開車回家。" },
              ].map((item) => (
                <div key={item.title} className="inner-card p-5">
                  <h3 className="mb-2 text-lg">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="inner-card p-6 md:p-8">
            <h2 className="mb-6 text-2xl">認識我們的團隊</h2>
            <div className="space-y-6">
              <div className="border-l-2 border-gold pl-4">
                <h3 className="mb-1 text-lg">崑哥（創辦人）</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">高雄在地{years}年經驗，見證台灣二手車市場發展，深諳車況評估和市場行情。崑哥的堅持是：不賺昧心錢，只賣放心車。</p>
              </div>
              <div className="border-l-2 border-gold pl-4">
                <h3 className="mb-1 text-lg">貸款專員團隊</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">與多家銀行及融資公司合作，專業評估貸款方案，最快1天核貸。無論信用瑕疵、無薪資轉帳，我們都能幫您找到最適的方案。</p>
              </div>
              <div className="border-l-2 border-gold pl-4">
                <h3 className="mb-1 text-lg">驗車及整備團隊</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">與認證機構緊密配合，確保每台車都經過嚴格檢查。整備團隊細心照顧每個細節，只有在車況達標後才送到客人手上。</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="mb-6 text-2xl">服務範圍</h2>
            <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
              雖然總店位於高雄三民區，但我們的服務不局限於高雄。外縣市客人可享有以下服務：
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {["高雄", "台南", "屏東", "嘉義", "台中"].map((area) => (
                <div key={area} className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 shrink-0 text-gold" />
                  <span>{area}二手車交易</span>
                </div>
              ))}
            </div>
            <div className="inner-card mt-6 p-4">
              <h3 className="mb-2 text-base">高雄以外客人享有</h3>
              <ul className="space-y-1.5 text-sm text-muted-foreground">
                <li>免費到高鐵左營站接駁（台中以南）</li>
                <li>專業線上看車諮詢</li>
                <li>貸款全程線上辦理</li>
                <li>可自行攜帶驗車師傅到場檢查</li>
                <li>過戶代辦服務，無額外手續費</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="mb-6 text-2xl">為什麼選擇崑家汽車？</h2>
            <div className="space-y-4">
              {[
                { title: `${years}年在地信譽`, desc: "多年來扎根高雄，靠口碑一步步累積，是三民區大順路上的老字號，許多客人甚至是世代相傳的買家。" },
                { title: "全車第三方認證＋實車實價", desc: "每台車都有獨立認證報告，定價透明無隱藏費用。在崑家買車，你看到的價格就是最終價格。" },
                { title: "貸款團隊", desc: "合作多家銀行及融資公司，貸款審核速度快。即使信用瑕疵或無薪資轉帳也有辦法，最快1天核貸。" },
                { title: "最快3小時交車", desc: "確定購車後，文件準備、過戶申辦、交車檢查，最快3小時全部搞定。" },
                { title: "外縣市免費接駁＋過戶免手續費", desc: "台南、屏東、嘉義、台中的客人搭高鐵到高雄，我們免費接駁。過戶完全代辦，不額外收手續費。" },
                { title: "歡迎攜帶驗車師傅", desc: "對車況有疑慮？你可以自行聘請驗車師傅到場檢查，我們完全配合。" },
              ].map((item) => (
                <div key={item.title} className="inner-card border-l-2 border-l-gold p-4">
                  <h3 className="mb-1 text-base">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="inner-card p-6 md:p-8">
            <h2 className="mb-6 text-2xl">認證與保障</h2>
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <h3 className="mb-2 text-base">第三方認證報告</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">所有車輛均通過獨立認證機構檢查，涵蓋車身鈑金、引擎、底盤、電子系統、里程真偽等全面項目。認證報告在成交時附贈，無額外費用。</p>
              </div>
              <div>
                <h3 className="mb-2 text-base">車況透明保障</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">不誇大不隱瞞，車輛里程、過戶次數、修復紀錄一覽無遺。交車前若發現品質未符預期，客人有完整的權利要求解決。</p>
              </div>
              <div>
                <h3 className="mb-2 text-base">貸款保障</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">與正規銀行及融資公司合作，貸款流程透明、利率公開。無隱藏費用，所有條款白紙黑字，簽約前完全理解再說好。</p>
              </div>
              <div>
                <h3 className="mb-2 text-base">過戶代辦服務</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">我們代客到監理站辦理過戶手續，最快1-2個工作天完成。客人無須自行奔波，完全無手續費。</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="mb-6 text-2xl">來訪我們</h2>
            <div className="inner-card p-5">
              <p className="text-sm text-muted-foreground">高雄市三民區大順二路269號（肯德基斜對面）</p>
              <p className="mt-2 text-sm text-muted-foreground">每日 09:30–20:00 · 電話 0936-812-818</p>
              <a
                href="https://maps.google.com/?q=崑家汽車+高雄市三民區大順二路269號"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-detail mt-4 min-h-12"
              >
                在 Google 地圖開啟
              </a>
            </div>
          </section>

          <section className="inner-card p-6 md:p-8">
            <h2 className="mb-6 text-2xl">聯絡崑家汽車</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <h3 className="mb-2 flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-gold" />
                  地址
                </h3>
                <p className="text-sm text-muted-foreground">高雄市三民區大順二路269號（肯德基斜對面）</p>
              </div>
              <div>
                <h3 className="mb-2 text-sm">電話</h3>
                <a href="tel:0936812818" className="text-sm tabular-nums text-foreground hover:text-gold">0936-812-818</a>
              </div>
              <div>
                <h3 className="mb-2 flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-gold" />
                  營業時間
                </h3>
                <p className="text-sm text-muted-foreground">每日 09:30–20:00</p>
              </div>
            </div>
            <div className="mt-8 flex flex-col gap-3 border-t border-border pt-8 sm:flex-row">
              <a href="https://page.line.me/825oftez" target="_blank" rel="noopener noreferrer" className="btn-line min-h-12 px-5">
                LINE 免費諮詢 @825oftez
              </a>
              <a href="tel:0936812818" className="btn-detail min-h-12 px-5 tabular-nums">
                直接撥電：0936-812-818
              </a>
            </div>
            <nav className="fx-dock mt-6" aria-label="快速聯絡">
              <a href="https://page.line.me/825oftez" target="_blank" rel="noopener noreferrer" className="btn-line"><span>LINE</span></a>
              <a href="tel:0936812818" className="btn-detail tabular-nums"><span>打電話</span></a>
              <a href="/car-valuation" className="btn-detail"><span>估價</span></a>
              <a href="/loan-calculator" className="btn-detail"><span>貸款</span></a>
            </nav>
          </section>

          <div className="inner-card p-6">
            <h2 className="mb-4 text-base">更多資訊</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <a href="/car-valuation" className="text-sm text-foreground hover:text-gold">二手車估價工具</a>
              <a href="/blog" className="text-sm text-foreground hover:text-gold">購車攻略</a>
              <a href="/faq" className="text-sm text-foreground hover:text-gold">常見問題 FAQ</a>
              <a href="/loan-inquiry" className="text-sm text-foreground hover:text-gold">貸款評估</a>
            </div>
          </div>
        </div>
      </main>
    </PublicPageShell>
  );
}
