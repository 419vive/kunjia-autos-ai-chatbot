import { useState, useEffect } from "react";
import { Phone } from "lucide-react";

interface StickyBookingBarProps {
  vehicleId?: number | string;
  vehicleName?: string;
  variant?: "default" | "showroom";
}

const LINE_HREF = "https://page.line.me/825oftez";

function LineIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63h2.386c.349 0 .63.285.63.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63.349 0 .631.285.631.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
    </svg>
  );
}

export default function StickyBookingBar({ vehicleId, vehicleName, variant = "showroom" }: StickyBookingBarProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 100);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const lineMsg = vehicleId && vehicleName
    ? encodeURIComponent(`我想了解這台 ${vehicleName}`)
    : "";
  const lineUrl = lineMsg
    ? `${LINE_HREF}?openQrCodeReader=false&msg=${lineMsg}`
    : LINE_HREF;

  if (variant === "showroom") {
    return (
      <div
        className={`booking-bar booking-bar-showroom
          fixed bottom-0 left-0 right-0 z-50
          flex lg:hidden
          transition-transform duration-300 ease-out
          ${visible ? "translate-y-0" : "translate-y-full"}
          border-t border-border bg-white
        `}
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <a
          href="tel:0936812818"
          className="booking-bar-phone flex flex-1 items-center justify-center gap-2 py-3.5 min-h-[52px] text-sm font-semibold bg-white text-foreground border-r border-border"
        >
          <Phone className="h-4 w-4" />
          撥打電話
        </a>
        <a
          href={lineUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="booking-bar-line flex flex-1 items-center justify-center gap-2 py-3.5 min-h-[52px] text-sm font-semibold"
          style={{ background: "var(--showroom-green, #1d4438)", color: "white" }}
        >
          <LineIcon className="h-4 w-4" />
          LINE 詢問
        </a>
      </div>
    );
  }

  return (
    <div
      className={`booking-bar
        fixed bottom-0 left-0 right-0 z-50
        flex lg:hidden
        transition-transform duration-300 ease-out
        ${visible ? "translate-y-0" : "translate-y-full"}
        border-t border-border
      `}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <a
        href="tel:0936812818"
        className="flex flex-1 items-center justify-center gap-2 py-4 min-h-[44px] text-sm font-bold bg-background text-foreground"
      >
        <Phone className="h-4 w-4" />
        撥打電話
      </a>
      <a
        href={lineUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-1 items-center justify-center gap-2 py-4 min-h-[44px] text-sm font-bold bg-line text-line-foreground"
      >
        <LineIcon className="h-4 w-4" />
        LINE 詢問
      </a>
    </div>
  );
}
