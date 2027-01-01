import { useEffect } from "react";
import { useRoute } from "wouter";
import { getBlogPost, getRelatedPosts } from "@/data/blogPosts";
import { Calendar, User } from "lucide-react";
import PublicPageShell from "@/components/PublicPageShell";
import { yearsInBusiness } from "../../../shared/shopConfig";
import {
  INSPECTION_COST_SLUG,
  INSPECTION_COST_TITLE,
} from "../../../shared/rankingAttackSeo";

export default function BlogPost() {
  const [, params] = useRoute("/blog/:slug");
  const slug = params?.slug ?? "";
  const post = getBlogPost(slug);
  const related = getRelatedPosts(slug, 3);

  useEffect(() => {
    if (!post) return;
    document.title = slug === INSPECTION_COST_SLUG
      ? INSPECTION_COST_TITLE
      : `${post.title}｜崑家汽車`;
  }, [post, slug]);

  if (!post) {
    return (
      <PublicPageShell
        kicker="購車攻略"
        title="找不到這篇文章"
        description="文章可能已移除或連結有誤。"
        crumbs={[{ label: "首頁", href: "/" }, { label: "購車攻略", href: "/blog" }, { label: "找不到文章" }]}
      >
        <div className="container py-10">
          <a href="/blog" className="btn-detail">回到購車攻略</a>
        </div>
      </PublicPageShell>
    );
  }

  return (
    <PublicPageShell
      kicker={post.category}
      title={post.title}
      description={post.description}
      crumbs={[
        { label: "首頁", href: "/" },
        { label: "購車攻略", href: "/blog" },
        { label: post.title },
      ]}
    >
      <div className="container py-8">
        <div className="mb-6 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1 tabular-nums">
            <Calendar className="h-3.5 w-3.5" /> 發佈：{post.publishedAt}
          </span>
          <span className="flex items-center gap-1 tabular-nums">
            <Calendar className="h-3.5 w-3.5" /> 更新：{post.updatedAt}
          </span>
          <span className="flex items-center gap-1">
            <User className="h-3.5 w-3.5" /> {post.author}
          </span>
        </div>

        <div className="md:grid md:grid-cols-[1fr_260px] md:gap-6 lg:grid-cols-[1fr_300px] lg:gap-10">
          <article>
            {slug === INSPECTION_COST_SLUG && (
              <aside className="fx-pin mb-6" data-effect="pin" aria-label="驗車步驟">
                <p className="mb-2 text-sm font-medium">讀這篇時對照</p>
                <ol>
                  <li data-step="0">3 種驗車比一比</li>
                  <li data-step="1">常見認證機構</li>
                  <li data-step="2">誰付認證費</li>
                  <li data-step="3">怎麼讀認證報告</li>
                  <li data-step="4">崑家汽車的做法</li>
                </ol>
              </aside>
            )}
            {slug !== INSPECTION_COST_SLUG && (
              <p className="answer-summary mb-6 border-l-2 border-gold bg-card p-4 text-sm leading-relaxed text-muted-foreground" data-speakable>
                {post.description}
              </p>
            )}

            <div
              className="prose prose-sm sm:prose max-w-none
                prose-headings:font-display prose-headings:text-foreground
                prose-h2:mt-8 prose-h2:mb-3 prose-h2:border-b prose-h2:border-border prose-h2:pb-2
                prose-h3:mt-5 prose-h3:mb-2
                prose-p:leading-relaxed prose-p:text-muted-foreground prose-p:mb-4
                prose-ul:my-3 prose-li:my-1 prose-li:text-muted-foreground
                prose-strong:text-foreground
                prose-table:w-full prose-td:p-2 prose-th:p-2"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />

            {slug === INSPECTION_COST_SLUG && (
              <div className="inner-card fx-holo mt-8 p-6" data-effect="holo">
                <p className="text-xs tracking-[0.18em] text-gold">高雄認證車</p>
                <h2 className="mt-2 text-2xl">看過費用表，直接核對實車報告</h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  崑家汽車在售車附第三方認證，採實車實價。門市位於高雄市三民區大順二路269號，每日 09:30–20:00，電話 0936-812-818。
                </p>
                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <a href="/" className="btn-primary min-h-12 px-5">看高雄在售認證車</a>
                  <a href="/line" className="btn-line min-h-12 px-5">LINE 免費問車</a>
                </div>
              </div>
            )}

            <div className="mt-8 border-t border-border pt-6">
              <div className="inner-card flex items-start gap-4 p-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-foreground text-lg text-primary-foreground">
                  賴
                </div>
                <div>
                  <p className="text-sm font-semibold" data-speakable>賴崑家｜崑家汽車創辦人</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground" data-speakable>
                    高雄在地超過{yearsInBusiness()}年二手車買賣經驗，專精車輛鑑定、貸款規劃與第三方認證制度。堅持實車實價、正派經營的理念。
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-border pt-4">
              <p className="mb-2 text-xs text-muted-foreground">相關關鍵字：</p>
              <div className="flex flex-wrap gap-2">
                {post.keywords.map(k => (
                  <span key={k} className="border border-border px-2 py-1 text-xs text-muted-foreground">{k}</span>
                ))}
              </div>
            </div>
          </article>

          <aside className="mt-10 space-y-6 lg:mt-0">
            <div className="inner-card sticky top-4 p-5">
              <h3 className="mb-1 text-base">有購車問題？</h3>
              <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
                崑家汽車{yearsInBusiness()}年經驗，免費 LINE 諮詢，不強迫推銷
              </p>
              <a href="https://page.line.me/825oftez" target="_blank" rel="noopener noreferrer" className="btn-line min-h-12 w-full">
                LINE 免費諮詢
              </a>
              <a href="/" className="btn-detail mt-2 min-h-12 w-full">瀏覽在售車輛</a>
              <a href="/kaohsiung-used-cars" className="btn-detail mt-2 min-h-12 w-full">高雄二手車／中古車</a>
              <a href="/faq" className="btn-detail mt-2 min-h-12 w-full">常見問題 FAQ</a>
            </div>

            {related.length > 0 && (
              <div>
                <h3 className="mb-3 text-base">相關文章</h3>
                <div className="space-y-3">
                  {related.map(r => (
                    <a key={r.slug} href={`/blog/${r.slug}`} className="inner-card block p-3">
                      <span className="text-xs text-gold">{r.category}</span>
                      <p className="mt-1 text-sm leading-snug">{r.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground tabular-nums">{r.publishedAt}</p>
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h3 className="mb-3 text-base">依預算找車</h3>
              <div className="space-y-2">
                <a href="/price/under-30" className="block text-sm text-foreground hover:text-gold">30萬以下二手車</a>
                <a href="/price/30-50" className="block text-sm text-foreground hover:text-gold">30-50萬二手車</a>
                <a href="/price/50-80" className="block text-sm text-foreground hover:text-gold">50-80萬二手車</a>
                <a href="/price/over-80" className="block text-sm text-foreground hover:text-gold">80萬以上二手車</a>
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-base">熱門品牌二手車</h3>
              <div className="flex flex-wrap gap-1.5">
                {["Toyota", "Honda", "BMW", "Benz", "Mazda", "Nissan", "Lexus", "Ford", "Volkswagen", "Mitsubishi"].map(brand => (
                  <a
                    key={brand}
                    href={`/brand/${encodeURIComponent(brand)}`}
                    className="border border-border px-2 py-1 text-xs text-muted-foreground hover:text-foreground"
                  >
                    {brand}
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-base">服務地區</h3>
              <div className="space-y-2">
                <a href="/area/tainan" className="block text-sm text-foreground hover:text-gold">台南二手車</a>
                <a href="/area/pingtung" className="block text-sm text-foreground hover:text-gold">屏東二手車</a>
                <a href="/area/taichung" className="block text-sm text-foreground hover:text-gold">台中二手車</a>
                <a href="/area/chiayi" className="block text-sm text-foreground hover:text-gold">嘉義二手車</a>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </PublicPageShell>
  );
}
