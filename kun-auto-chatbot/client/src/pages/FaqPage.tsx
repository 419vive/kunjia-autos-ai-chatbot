import { ChevronRight, HelpCircle } from "lucide-react";
import { useState } from "react";
import PublicPageShell from "@/components/PublicPageShell";
import { yearsInBusiness } from "../../../shared/shopConfig";
import { getFaqPageItems, type FaqPageItem } from "../../../shared/faqPageData";

const FAQ_DATA: FaqPageItem[] = getFaqPageItems();

const CATEGORIES = Array.from(new Set(FAQ_DATA.map((f) => f.category)));

function FaqAccordion({ item, isOpen, onToggle }: { item: FaqPageItem; isOpen: boolean; onToggle: () => void }) {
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
