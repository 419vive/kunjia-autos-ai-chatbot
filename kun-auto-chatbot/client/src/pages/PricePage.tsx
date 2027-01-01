import { Skeleton } from "@/components/ui/skeleton";
import { Car } from "lucide-react";
import { useRoute, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import PublicPageShell from "@/components/PublicPageShell";
import { VehicleListCard } from "@/components/VehicleListCard";

const LINE_OA_URL = "https://page.line.me/825oftez";

type PriceRange = "under-30" | "30-50" | "50-80" | "over-80";

interface RangeMeta {
  label: string;
  h1: string;
  description: string;
  filter: (price: number) => boolean;
}

const RANGE_META: Record<PriceRange, RangeMeta> = {
  "under-30": {
    label: "30萬以下",
    h1: "30萬以下二手車推薦｜崑家汽車",
    description:
      "預算有限也能找到好車。崑家汽車精選30萬以下優質二手車，每台車況透明、第三方認證。",
    filter: (p) => p < 30,
  },
  "30-50": {
    label: "30-50萬",
    h1: "30-50萬二手車推薦｜崑家汽車",
    description:
      "30至50萬預算，是二手車市場最熱門的區間。崑家汽車提供各式車款，品質保證、車況透明。",
    filter: (p) => p >= 30 && p < 50,
  },
  "50-80": {
    label: "50-80萬",
    h1: "50-80萬二手車推薦｜崑家汽車",
    description:
      "中高價位區間，進口車款、SUV 皆有。崑家汽車嚴選50至80萬二手車，品牌多元、車況優良。",
    filter: (p) => p >= 50 && p < 80,
  },
  "over-80": {
    label: "80萬以上",
    h1: "80萬以上二手車推薦｜崑家汽車",
    description:
      "崑家汽車提供80萬以上精選二手車，每台皆經過嚴格車況檢驗。",
    filter: (p) => p >= 80,
  },
};

function isValidRange(range: string): range is PriceRange {
  return Object.keys(RANGE_META).includes(range);
}

export default function PricePage() {
  const [, params] = useRoute("/price/:range");
  const [, setLocation] = useLocation();

  const rawRange = params?.range ?? "";

  if (!isValidRange(rawRange)) {
    setLocation("/");
    return null;
  }

  const range = rawRange as PriceRange;
  const meta = RANGE_META[range];

  const { data: vehiclesData, isLoading } = trpc.vehicle.list.useQuery();
  const vehicles = vehiclesData?.items;

  const filtered =
    vehicles?.filter((v) => meta.filter(Number(v.price))) ?? [];

  return (
    <PublicPageShell
      kicker="依預算找車"
      title={meta.h1}
      description={meta.description}
      crumbs={[{ label: "首頁", href: "/" }, { label: `${meta.label} 二手車` }]}
      bookingBar
    >
      <main className="container py-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {!isLoading && (
            <p className="text-sm text-muted-foreground">
              共找到 <span className="font-semibold tabular-nums text-foreground">{filtered.length}</span> 台 {meta.label} 二手車
            </p>
          )}
          <a href="/" className="btn-detail min-h-11 px-3 text-sm">回到全部車款</a>
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="inner-card overflow-hidden">
                <Skeleton className="aspect-[4/3]" />
                <div className="space-y-2 p-4">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-muted-foreground">
            <Car className="mx-auto mb-3 h-12 w-12 opacity-30" />
            <p className="text-base font-medium text-foreground">目前沒有 {meta.label} 的車款</p>
            <p className="mt-1 text-sm">請稍後再來，或聯繫我們了解最新車況</p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a href="/" className="btn-primary min-h-12 px-4">回到首頁看全部車款</a>
              <a href={LINE_OA_URL} target="_blank" rel="noopener noreferrer" className="btn-line min-h-12 px-4">
                LINE 詢問最新車況
              </a>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((v, index) => (
              <VehicleListCard key={v.id} vehicle={v} priority={index === 0} />
            ))}
          </div>
        )}

        <div className="inner-card mt-12 p-6">
          <h2 className="mb-4 text-base">其他預算區間</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {range !== "under-30" && <a href="/price/under-30" className="text-sm text-foreground hover:text-gold">30萬以下二手車</a>}
            {range !== "30-50" && <a href="/price/30-50" className="text-sm text-foreground hover:text-gold">30-50萬二手車</a>}
            {range !== "50-80" && <a href="/price/50-80" className="text-sm text-foreground hover:text-gold">50-80萬二手車</a>}
            {range !== "over-80" && <a href="/price/over-80" className="text-sm text-foreground hover:text-gold">80萬以上二手車</a>}
          </div>
          <h2 className="mb-4 mt-6 text-base">延伸閱讀</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <a href="/blog/buy-used-car-guide" className="text-sm text-foreground hover:text-gold">買二手車7大注意事項</a>
            <a href="/blog/used-car-loan-guide" className="text-sm text-foreground hover:text-gold">二手車貸款全攻略</a>
            <a href="/faq" className="text-sm text-foreground hover:text-gold">常見問題 FAQ</a>
            <a href="/blog" className="text-sm text-foreground hover:text-gold">更多購車攻略</a>
          </div>
        </div>
      </main>
    </PublicPageShell>
  );
}
