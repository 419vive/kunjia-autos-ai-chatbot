import { useState, useMemo, useEffect, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { ProgressiveImage } from "@/components/ProgressiveImage";
import { Car, X, Gauge, Fuel, Calendar, ArrowRight, Phone } from "lucide-react";

const MAX_COMPARE = 3;

/** Get/set compare list in localStorage */
function getCompareIds(): number[] {
  try {
    const raw = localStorage.getItem("kun-compare-ids");
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function setCompareIds(ids: number[]) {
  localStorage.setItem("kun-compare-ids", JSON.stringify(ids.slice(0, MAX_COMPARE)));
}

/** Hook for compare list */
export function useCompareList() {
  const [ids, setIds] = useState<number[]>(getCompareIds);

  const toggle = (id: number) => {
    setIds(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id].slice(0, MAX_COMPARE);
      setCompareIds(next);
      return next;
    });
  };

  const clear = () => { setIds([]); setCompareIds([]); };
  const has = (id: number) => ids.includes(id);

  return { ids, toggle, clear, has, count: ids.length };
}

/** Floating compare bar shown on Home page */
export function CompareBar({ ids, onClear }: { ids: number[]; onClear: () => void }) {
  const [open, setOpen] = useState(false);

  if (ids.length === 0) return null;

  return (
    <>
      {/* Floating bar */}
      <div className="fixed bottom-20 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 border border-border bg-card px-5 py-2.5">
        <span className="text-sm font-medium tabular-nums">{ids.length} 台車待比較</span>
        <button
          onClick={() => setOpen(true)}
          className="min-h-11 border border-foreground px-4 text-sm font-medium"
        >
          開始比較
        </button>
        <button onClick={onClear} className="min-h-11 min-w-11 p-1">
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Compare modal */}
      {open && (
        <CompareModal ids={ids} onClose={() => setOpen(false)} />
      )}
    </>
  );
}

/** Full-screen compare modal */
function CompareModal({ ids, onClose }: { ids: number[]; onClose: () => void }) {
  const { data: allVehiclesData } = trpc.vehicle.list.useQuery();
  const allVehicles = allVehiclesData?.items;

  const vehicles = useMemo(() => {
    if (!allVehicles) return [];
    return ids.map(id => allVehicles.find(v => v.id === id)).filter(Boolean) as any[];
  }, [allVehicles, ids]);

  // Spec rows to compare - only show rows where at least one vehicle has data
  const specRows = useMemo(() => {
    if (vehicles.length === 0) return [];
    const allRows = [
      { label: "售價", key: "price", format: (v: any) => v.priceDisplay || `${v.price}萬` },
      { label: "年份", key: "modelYear", format: (v: any) => v.modelYear ? `${v.modelYear}年` : "-" },
      { label: "里程", key: "mileage", format: (v: any) => v.mileage || "-" },
      { label: "排氣量", key: "displacement", format: (v: any) => v.displacement || "-" },
      { label: "變速箱", key: "transmission", format: (v: any) => v.transmission || "-" },
      { label: "燃料", key: "fuelType", format: (v: any) => v.fuelType || "-" },
      { label: "顏色", key: "color", format: (v: any) => v.color || "-" },
      { label: "車型", key: "bodyType", format: (v: any) => v.bodyType || "-" },
    ];
    return allRows.filter(row => {
      if (row.key === "price" || row.key === "modelYear") return true;
      return vehicles.some((v: any) => v[row.key] && String(v[row.key]).trim());
    });
  }, [vehicles]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-start justify-center pt-8 sm:pt-16 px-4 overflow-y-auto"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="mb-8 w-full max-w-[95vw] border border-border bg-background sm:max-w-2xl md:max-w-3xl lg:max-w-4xl">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="flex items-center gap-2 font-display text-lg">
            <Car className="h-5 w-5" />
            車輛比較 ({vehicles.length} 台)
          </h2>
          <button onClick={onClose} className="min-h-11 min-w-11 p-2" aria-label="關閉車輛比較">
            <X className="h-5 w-5" />
          </button>
        </div>

        {vehicles.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">載入中...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              {/* Vehicle photos + names */}
              <thead>
                <tr>
                  <th className="w-28 sm:w-36 p-3 text-left text-xs font-medium text-muted-foreground align-top">車款</th>
                  {vehicles.map((v: any) => {
                    const photos = v.photoUrls?.split("|").filter((u: string) => u.trim()) || [];
                    return (
                      <th key={v.id} className="p-3 align-top min-w-[120px] sm:min-w-[160px]">
                        <div className="rounded-xl overflow-hidden mb-2 aspect-[16/10] bg-muted">
                          {photos[0] ? (
                            <ProgressiveImage src={photos[0]} alt={`${v.brand} ${v.model}`} containerClassName="w-full h-full" aspectRatio="16/10" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center"><Car className="h-8 w-8 text-muted-foreground/30" /></div>
                          )}
                        </div>
                        <p className="font-display text-sm">{v.brand} {v.model}</p>
                        <p className="mt-0.5 text-base font-semibold tabular-nums text-gold">{v.priceDisplay || `${v.price}萬`}</p>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {specRows.map((row, i) => (
                  <tr key={row.key} className={i % 2 === 0 ? "bg-muted/30" : ""}>
                    <td className="px-3 py-2.5 text-xs font-medium text-muted-foreground">{row.label}</td>
                    {vehicles.map((v: any) => (
                      <td key={v.id} className="px-3 py-2.5 text-sm">{row.format(v)}</td>
                    ))}
                  </tr>
                ))}
                {/* Features row (special) */}
                <tr className={specRows.length % 2 === 0 ? "bg-muted/30" : ""}>
                  <td className="px-3 py-2.5 text-xs font-medium text-muted-foreground">配備</td>
                  {vehicles.map((v: any) => (
                    <td key={v.id} className="px-3 py-2.5 text-xs leading-relaxed">
                      {v.features ? v.features.split(",").slice(0, 6).join("、") : "-"}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* CTA footer */}
        <div className="flex flex-wrap items-center justify-center gap-3 border-t border-border px-6 py-4">
          <a
            href="tel:0936812818"
            className="flex min-h-12 items-center gap-2 bg-primary px-5 text-sm font-medium text-primary-foreground"
          >
            <Phone className="h-4 w-4" />
            打電話問阿家
          </a>
          <a
            href="https://page.line.me/825oftez"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-12 items-center gap-2 bg-line px-5 text-sm font-medium text-line-foreground"
          >
            LINE 問車
          </a>
        </div>
      </div>
    </div>
  );
}
