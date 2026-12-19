import { useEffect, useState, useMemo, useRef } from "react";
import { MessageCircle, Smartphone, Monitor, ArrowRight, Phone } from "lucide-react";
import { trackLineRedirect } from "@/lib/pixels";
import PublicPageShell from "@/components/PublicPageShell";
import { yearsInBusiness } from "../../../shared/shopConfig";

type DeviceType = "mobile" | "desktop";

function detectDevice(): DeviceType {
  const ua = navigator.userAgent || "";
  if (
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua) ||
    (navigator.maxTouchPoints > 0 && window.innerWidth < 1024)
  ) {
    return "mobile";
  }
  return "desktop";
}

const LINE_URL = "https://page.line.me/825oftez";
const WEBSITE_URL = "/";

export default function SmartRedirect() {
  const device = useMemo(() => detectDevice(), []);
  const [redirectCancelled, setRedirectCancelled] = useState(false);
  const redirectFired = useRef(false);

  useEffect(() => {
    if (redirectCancelled || redirectFired.current) return;
    redirectFired.current = true;

    if (device === "mobile") {
      trackLineRedirect().then(() => {
        window.location.href = LINE_URL;
      });
    } else {
      const timer = setTimeout(() => {
        window.location.href = WEBSITE_URL;
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [device, redirectCancelled]);

  return (
    <PublicPageShell
      kicker="聯絡崑家"
      title="崑家汽車"
      description={`高雄在地${yearsInBusiness()}年二手車行。每日 09:30–20:00。`}
      crumbs={[{ label: "首頁", href: "/" }, { label: "聯絡" }]}
    >
      <div className="container max-w-md py-10">
        <div className="inner-card p-6">
          {!redirectCancelled ? (
            <div className="py-4 text-center">
              <div className="mb-4 inline-flex h-14 w-14 items-center justify-center border border-border">
                {device === "mobile" ? (
                  <Smartphone className="h-7 w-7 text-gold" />
                ) : (
                  <Monitor className="h-7 w-7 text-gold" />
                )}
              </div>
              <p className="mb-1 text-lg font-medium">
                {device === "mobile" ? "前往崑家汽車官方 LINE" : "正在為您導向崑家汽車官網"}
              </p>
              <p className="mb-6 text-sm text-muted-foreground">
                {device === "mobile" ? "正在為您開啟 LINE 官方帳號..." : "正在跳轉中..."}
              </p>
              <button
                onClick={() => {
                  setRedirectCancelled(true);
                  redirectFired.current = false;
                }}
                className="text-sm text-muted-foreground underline underline-offset-2 hover:text-foreground"
              >
                取消自動跳轉，手動選擇
              </button>
            </div>
          ) : (
            <div className="space-y-3 py-2">
              <p className="mb-4 text-center text-sm text-muted-foreground">
                請選擇您想要的聯繫方式：
              </p>
              <a href={LINE_URL} className="btn-line min-h-12 w-full justify-between px-4">
                <span>LINE 官方帳號</span>
                <ArrowRight className="h-4 w-4" />
              </a>
              <a href={WEBSITE_URL} className="btn-detail min-h-12 w-full justify-between px-4">
                <span className="inline-flex items-center gap-2">
                  <MessageCircle className="h-4 w-4" />
                  崑家汽車官網
                </span>
                <ArrowRight className="h-4 w-4" />
              </a>
              <a href="tel:0936812818" className="btn-detail min-h-12 w-full justify-between px-4 tabular-nums">
                <span className="inline-flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  0936-812-818
                </span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          )}
          <p className="mt-6 border-t border-border pt-4 text-center text-xs text-muted-foreground">
            崑家汽車 · 高雄市三民區大順二路269號 · 每日 09:30–20:00
          </p>
        </div>
      </div>
    </PublicPageShell>
  );
}
