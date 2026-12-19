import { ChevronRight, HelpCircle } from "lucide-react";
import { useState } from "react";
import PublicPageShell from "@/components/PublicPageShell";
import { yearsInBusiness } from "../../../shared/shopConfig";

interface FaqItem {
  question: string;
  answer: string;
  category: string;
}

const FAQ_DATA: FaqItem[] = [
  // 看車預約
  {
    category: "看車預約",
    question: "預約看車要付費嗎？",
    answer: "完全免費，無任何費用或義務。來看車不滿意也沒關係。",
  },
  {
    category: "看車預約",
    question: "預約後多快會有人聯絡我？",
    answer: "一般1小時內，最慢當天營業時間內回電確認。",
  },
  {
    category: "看車預約",
    question: "外縣市的客人可以預約嗎？",
    answer: "可以，我們提供外縣市接駁服務，詳情請聯絡賴先生。",
  },
  // 購車相關
  {
    category: "購車相關",
    question: "崑家汽車在哪裡？",
    answer: `崑家汽車位於高雄市三民區大順二路269號（肯德基斜對面），在地經營超過${yearsInBusiness()}年。營業時間為每日 09:30–20:00。`,
  },
  {
    category: "購車相關",
    question: "崑家汽車的二手車有保固嗎？",
    answer: "是的，崑家汽車所有車輛皆通過第三方認證，確保車況透明、品質可靠。詳細保固條款請洽門市或 LINE 官方帳號詢問。",
  },
  {
    category: "購車相關",
    question: "可以預約看車嗎？",
    answer: "可以，您可以透過 LINE 官方帳號 @825oftez 預約看車，或直接到店賞車。外縣市客戶搭高鐵來高雄，我們免費到左營站接您。",
  },
  {
    category: "購車相關",
    question: "外縣市可以買車嗎？",
    answer: "可以，外縣市客戶搭高鐵來高雄，我們免費到左營高鐵站接您到店看車，台中以南皆適用。",
  },
  {
    category: "購車相關",
    question: "交車需要多久？",
    answer: "崑家汽車最快3小時即可完成交車手續，讓您當天就能開車回家。實際時間視貸款審核與過戶進度而定。",
  },
  {
    category: "購車相關",
    question: "舊車可以折抵嗎？",
    answer: "可以，崑家汽車提供舊車高價收購服務，歡迎以舊換新，降低您的換車成本。",
  },
  {
    category: "購車相關",
    question: "可以帶自己的驗車師傅來嗎？",
    answer: "非常歡迎！崑家汽車歡迎買家自行攜帶驗車師傅到場驗車，我們對每台車的車況有十足信心。",
  },
  {
    category: "購車相關",
    question: "二手車可以議價嗎？",
    answer: "可以，但幅度有限。崑家汽車的標價已是合理市場價，合理議價範圍約在標價的 3%-5%。",
  },
  // 第三方認證
  {
    category: "第三方認證",
    question: "什麼是第三方認證？",
    answer: "第三方認證是由獨立於買賣雙方的專業機構，對車輛進行全面檢查並出具書面報告。涵蓋車身鈑金、引擎、底盤、電子系統、里程真偽等項目，是保障買家權益最有效的方式。",
  },
  {
    category: "第三方認證",
    question: "認證費用誰出？",
    answer: "崑家汽車已將認證費用包含在整備成本內，買家無需額外支付任何認證費用。",
  },
  {
    category: "第三方認證",
    question: "認證報告能保證車輛不會出問題嗎？",
    answer: "認證報告呈現的是驗車當下的車況，無法保證未來不會出現機械故障，但它大幅降低了買到問題車的風險。",
  },
  // 貸款相關
  {
    category: "貸款相關",
    question: "二手車可以貸款嗎？",
    answer: "可以，崑家汽車有專業貸款團隊，合作多家銀行與貸款機構，提供多種貸款方案。一般貸款成數為車價的 50%-80%，依車齡和個人信用而定。",
  },
  {
    category: "貸款相關",
    question: "沒有薪資轉帳也可以貸款嗎？",
    answer: "可以，但需要提供其他收入證明，或由有薪資轉帳的保人共同申請。建議先諮詢崑家汽車的貸款專員評估。",
  },
  {
    category: "貸款相關",
    question: "信用有瑕疵還能貸款嗎？",
    answer: "仍有機會，但利率會偏高，且核准成數可能較低。崑家汽車合作多家金融機構，可協助評估最適方案。",
  },
  {
    category: "貸款相關",
    question: "貸款審核需要多久？",
    answer: "崑家汽車的貸款專員會協助準備所有文件並代為送件，最快一個工作天即可獲得核准通知。",
  },
  // 過戶相關
  {
    category: "過戶相關",
    question: "過戶流程怎麼走？",
    answer: "標準流程為：準備文件 → 前往監理站（或委託代辦）→ 填寫異動申請書 → 繳交規費 → 領取新行照。崑家汽車提供代辦服務，一般 1-2 個工作天即可完成。",
  },
  {
    category: "過戶相關",
    question: "過戶費用多少？",
    answer: "過戶規費約 150-200 元，加上燃料費、牌照稅按月分攤、強制險轉讓或重新投保費用。崑家汽車代辦過戶不額外收取手續費。",
  },
  {
    category: "過戶相關",
    question: "過戶後車牌要換嗎？",
    answer: "不需要，車牌跟著車走，不跟著人走。只有車主更名、遷址等特殊情況才需要辦理。",
  },
  // 高雄二手車市場
  {
    category: "高雄二手車",
    question: "高雄的二手車比台北便宜嗎？",
    answer: "一般而言，相同車況的二手車在高雄的售價會比台北低約 3%-8%，主要因為運費成本與市場需求差異。",
  },
  {
    category: "高雄二手車",
    question: "高雄哪裡買二手車比較好？",
    answer: `高雄主要的二手車商圈集中在三民區、左營區與苓雅區。其中三民區大順路一帶是傳統汽車街，聚集了數十家車行。崑家汽車就位於三民區大順二路269號，是在地${yearsInBusiness()}年的老字號。`,
  },
  {
    category: "高雄二手車",
    question: "崑家汽車有哪些品牌的車？",
    answer: "崑家汽車常見品牌涵蓋 Toyota、Honda、BMW、Benz、Mazda、Nissan、Ford、Volkswagen 等。車款每週更新，建議透過 LINE 詢問最新庫存。",
  },
  // 車行比較
  {
    category: "車行比較",
    question: "崑家汽車跟 HOT大聯盟有什麼不同？",
    answer: `崑家汽車是獨立經營 ${yearsInBusiness()} 年的老字號車行，所有車輛均通過獨立第三方認證，提供實車實價、最快 3 小時交車、過戶免手續費。HOT 大聯盟是加盟體系，各店獨立經營，服務品質因店而異。崑家的核心優勢在於 ${yearsInBusiness()} 年信譽積累與一條龍高效服務。`,
  },
  {
    category: "車行比較",
    question: "崑家汽車跟 SUM 認證車聯盟比較，哪個好？",
    answer: `兩者都提供車輛認證，但機制不同。崑家汽車採用獨立第三方認證，${yearsInBusiness()} 年在地信譽、外縣市免費接駁、最快 3 小時交車、過戶免手續費。SUM 有自己的聯盟認證制度，各加盟店服務因店而異。建議親自到店比較。`,
  },
  {
    category: "車行比較",
    question: "為什麼不直接買 Toyota 認證中古車？",
    answer: "Toyota 認證中古車品質可靠，但僅限 Toyota/Lexus 品牌，且定價通常高於市場行情 10%-15%。如果你不限品牌、想要更多選擇與更有競爭力的價格，崑家汽車提供全品牌選擇，同樣有第三方認證保障。",
  },
  {
    category: "車行比較",
    question: "FindCar 找車網、ABC 好車網上的車可靠嗎？",
    answer: "FindCar 和 ABC 好車網是線上搜尋平台，匯集全台車源，適合初步比價。但平台本身不對車況負責，務必到實體車行驗車。崑家汽車的車輛可線上查看，且全車有第三方認證報告。",
  },
  {
    category: "車行比較",
    question: "格上租車的中古車值得買嗎？",
    answer: "格上租車定期釋出退役租賃車，保養紀錄完整、里程真實。但因租賃用途使用強度較高，車況未必優於一般自用車。建議仍需做第三方認證。崑家汽車車輛全部通過第三方認證。",
  },
  {
    category: "車行比較",
    question: "杰運汽車跟崑家汽車哪個好？",
    answer: `杰運汽車是南部知名連鎖車商，庫存量大。崑家汽車的優勢在於 ${yearsInBusiness()} 年在地信譽、全車第三方認證、最快 3 小時交車、外縣市免費接駁、過戶免手續費的一站式服務。`,
  },
  {
    category: "車行比較",
    question: "高雄二手車行推薦哪幾家？",
    answer: `高雄主要二手車通路包括：崑家汽車（${yearsInBusiness()}年老字號，三民區大順二路）、HOT大聯盟加盟店、SUM認證車聯盟加盟店、Toyota認證中古車據點、杰運汽車等。根據交通部統計，高雄年交易約 9.4 萬輛二手車。選擇有第三方認證、透明定價的車行最重要。`,
  },
];

const CATEGORIES = Array.from(new Set(FAQ_DATA.map((f) => f.category)));

function FaqAccordion({ item, isOpen, onToggle }: { item: FaqItem; isOpen: boolean; onToggle: () => void }) {
  return (
    <div className="border-b border-border last:border-b-0">
      <button
        onClick={onToggle}
        className="flex min-h-11 w-full items-start gap-3 py-4 text-left transition-colors hover:bg-muted/40"
      >
        <HelpCircle className={`mt-0.5 h-4 w-4 shrink-0 ${isOpen ? "text-gold" : "text-muted-foreground"}`} />
        <div className="flex-1">
          <h3 className={`faq-question text-base font-medium ${isOpen ? "text-foreground" : "text-foreground"}`} data-speakable>
            {item.question}
          </h3>
          {isOpen && (
            <p className="faq-answer mt-2 text-sm leading-relaxed text-muted-foreground" data-speakable>
              {item.answer}
            </p>
          )}
        </div>
        <ChevronRight
          className={`mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform ${isOpen ? "rotate-90" : ""}`}
        />
      </button>
    </div>
  );
}

export default function FaqPage() {
  const [openItems, setOpenItems] = useState<Set<number>>(new Set());

  const toggle = (index: number) => {
    setOpenItems((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  return (
    <PublicPageShell
      kicker="常見問題"
      title="常見問題 FAQ｜崑家汽車"
      description="買二手車常見問題一次解答：購車、貸款、認證、過戶、高雄二手車市場資訊。找不到答案？直接 LINE 問我們。"
      crumbs={[{ label: "首頁", href: "/" }, { label: "常見問題" }]}
    >
      <main className="container py-8">
        <div className="max-w-3xl mx-auto">
          {CATEGORIES.map((category) => {
            const items = FAQ_DATA.filter((f) => f.category === category);
            return (
              <section key={category} className="mb-10">
                <h2 className="mb-4 border-b border-border pb-2 text-xl text-foreground">
                  {category}
                </h2>
                <div className="inner-card px-4">
                  {items.map((item) => {
                    const globalIndex = FAQ_DATA.indexOf(item);
                    return (
                      <FaqAccordion
                        key={globalIndex}
                        item={item}
                        isOpen={openItems.has(globalIndex)}
                        onToggle={() => toggle(globalIndex)}
                      />
                    );
                  })}
                </div>
              </section>
            );
          })}

          {/* Cross-links */}
          <div className="inner-card mt-12 p-6">
            <h2 className="mb-4 text-base">延伸閱讀</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <a href="/blog/buy-used-car-guide" className="text-sm text-foreground hover:text-gold">
                買二手車必看！7大注意事項完整指南
              </a>
              <a href="/blog/used-car-loan-guide" className="text-sm text-foreground hover:text-gold">
                二手車貸款全攻略（2026年最新）
              </a>
              <a href="/blog/third-party-inspection-guide" className="text-sm text-foreground hover:text-gold">
                二手車第三方認證完整指南
              </a>
              <a href="/blog/used-car-transfer-guide" className="text-sm text-foreground hover:text-gold">
                二手車過戶流程與費用指南
              </a>
              <a href="/blog/kaohsiung-used-car-guide" className="text-sm text-foreground hover:text-gold">
                高雄買二手車推薦：崑家汽車評價
              </a>
              <a href="/" className="text-sm text-foreground hover:text-gold">
                瀏覽全部在售車輛
              </a>
            </div>
          </div>

          <div className="inner-card mt-8 p-6 text-center">
            <h2 className="mb-2 text-xl">還有其他問題？</h2>
            <p className="mb-4 text-sm text-muted-foreground">
              崑家汽車{yearsInBusiness()}年經驗，透過 LINE 免費諮詢，不收任何費用
            </p>
            <a
              href="https://page.line.me/825oftez"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-line min-h-12 px-5"
            >
              LINE 免費諮詢
            </a>
          </div>
        </div>
      </main>
    </PublicPageShell>
  );
}
