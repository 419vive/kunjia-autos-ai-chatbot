import { useState, useMemo } from "react";
import { blogPosts } from "@/data/blogPosts";
import { ChevronRight, Calendar, Search } from "lucide-react";
import PublicPageShell from "@/components/PublicPageShell";
import { yearsInBusiness } from "../../../shared/shopConfig";

export default function BlogIndex() {
  const [filter, setFilter] = useState<string>("全部");
  const [searchQ, setSearchQ] = useState("");

  const categories = useMemo(() => {
    const cats = Array.from(new Set(blogPosts.map(p => p.category)));
    return ["全部", ...cats];
  }, []);

  const filtered = useMemo(() => {
    return blogPosts.filter(p => {
      if (filter !== "全部" && p.category !== filter) return false;
      if (searchQ && !p.title.includes(searchQ) && !p.description.includes(searchQ) && !p.keywords.some(k => k.includes(searchQ))) return false;
      return true;
    });
  }, [filter, searchQ]);

  return (
    <PublicPageShell
      kicker="購車攻略"
      title="二手車攻略｜崑家汽車購車指南"
      description={`${yearsInBusiness()}年二手車專業知識，幫你避開買車地雷、規劃貸款、搞懂過戶手續。共 ${blogPosts.length} 篇專業攻略。`}
      crumbs={[{ label: "首頁", href: "/" }, { label: "購車攻略" }]}
    >
      <main className="container py-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`filter-chip ${filter === cat ? "is-active" : ""}`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="relative sm:ml-auto">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="搜尋文章..."
              value={searchQ}
              onChange={e => setSearchQ(e.target.value)}
              className="inner-field pl-8 sm:w-48"
            />
          </div>
        </div>

        <p className="mb-4 text-sm text-muted-foreground tabular-nums">
          顯示 {filtered.length} / {blogPosts.length} 篇文章
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((post) => (
            <a key={post.slug} href={`/blog/${post.slug}`} className="group inner-card block p-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-xs tracking-[0.12em] text-gold">{post.category}</span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
                  <Calendar className="h-3 w-3" />
                  {post.publishedAt}
                </span>
              </div>
              <h2 className="mb-2 text-xl leading-snug group-hover:text-gold">
                {post.title}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground line-clamp-3">
                {post.description}
              </p>
              <div className="mt-4 flex items-center gap-1 text-sm text-foreground">
                閱讀全文
                <ChevronRight className="h-3 w-3" />
              </div>
            </a>
          ))}
        </div>

        <div className="inner-card mt-12 p-6 text-center">
          <h2 className="mb-2 text-xl">有買車問題？直接問我們</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            崑家汽車{yearsInBusiness()}年經驗，任何二手車相關問題都可以透過 LINE 免費諮詢
          </p>
          <a href="https://page.line.me/825oftez" target="_blank" rel="noopener noreferrer" className="btn-line min-h-12 px-5">
            加入 LINE 免費諮詢
          </a>
        </div>

        <div className="inner-card mt-8 p-6">
          <h2 className="mb-4 text-base">找車？直接看庫存</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <a href="/price/under-30" className="text-sm text-foreground hover:text-gold">30萬以下二手車</a>
            <a href="/price/30-50" className="text-sm text-foreground hover:text-gold">30-50萬二手車</a>
            <a href="/price/50-80" className="text-sm text-foreground hover:text-gold">50-80萬二手車</a>
            <a href="/price/over-80" className="text-sm text-foreground hover:text-gold">80萬以上二手車</a>
            <a href="/" className="text-sm text-foreground hover:text-gold">全部在售車輛</a>
            <a href="/faq" className="text-sm text-foreground hover:text-gold">常見問題 FAQ</a>
          </div>
        </div>
      </main>
    </PublicPageShell>
  );
}
