import { Skeleton } from "@/components/ui/skeleton";
import { Car } from "lucide-react";
import { useRoute, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import PublicPageShell from "@/components/PublicPageShell";
import { VehicleListCard } from "@/components/VehicleListCard";

const LINE_OA_URL = "https://page.line.me/825oftez";

export default function BrandPage() {
  const [, params] = useRoute("/brand/:brand");
  const [, setLocation] = useLocation();

  const rawBrand = params?.brand ?? "";
  const brand = decodeURIComponent(rawBrand);

  const { data: vehiclesData, isLoading } = trpc.vehicle.list.useQuery();
  const vehicles = vehiclesData?.items;

  if (!brand || brand.trim() === "") {
    setLocation("/");
    return null;
  }

  const filtered =
    vehicles?.filter(
      (v) => v.brand.toLowerCase() === brand.toLowerCase()
    ) ?? [];

  return (
    <PublicPageShell
      kicker="依品牌找車"
      title={`${brand} 二手車推薦｜崑家汽車 高雄`}
      description={`崑家汽車提供精選${brand}二手車，每台車況透明、第三方認證。`}
      crumbs={[{ label: "首頁", href: "/" }, { label: `${brand} 二手車` }]}
      bookingBar
    >
      <main className="container py-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {!isLoading && (
            <p className="text-sm text-muted-foreground">
              共找到 <span className="font-semibold tabular-nums text-foreground">{filtered.length}</span> 台 {brand} 二手車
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
            <p className="text-base font-medium text-foreground">目前沒有 {brand} 的車款</p>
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
          <h2 className="mb-4 text-base">其他找車方式</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <a href="/price/under-30" className="text-sm text-foreground hover:text-gold">30萬以下二手車</a>
            <a href="/price/30-50" className="text-sm text-foreground hover:text-gold">30-50萬二手車</a>
            <a href="/price/50-80" className="text-sm text-foreground hover:text-gold">50-80萬二手車</a>
            <a href="/price/over-80" className="text-sm text-foreground hover:text-gold">80萬以上二手車</a>
            <a href="/blog" className="text-sm text-foreground hover:text-gold">購車攻略文章</a>
            <a href="/faq" className="text-sm text-foreground hover:text-gold">常見問題 FAQ</a>
          </div>
        </div>
      </main>
    </PublicPageShell>
  );
}
