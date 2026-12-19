import { useState, useEffect } from "react";
import { Calendar, Phone } from "lucide-react";

interface StickyBookingBarProps {
  vehicleId?: number | string;
  vehicleName?: string;
}

export default function StickyBookingBar({ vehicleId, vehicleName }: StickyBookingBarProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 200);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    // Check immediately in case the page is already scrolled
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const bookUrl = vehicleId
    ? `/book-visit?vehicleId=${vehicleId}&vehicle=${encodeURIComponent(vehicleName || "")}`
    : "/book-visit";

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
        href={bookUrl}
        className="flex flex-1 items-center justify-center gap-2 py-4 min-h-[44px] text-sm font-bold bg-primary text-primary-foreground"
      >
        <Calendar className="h-4 w-4" />
        免費預約看車
      </a>
      <a
        href="tel:0936812818"
        className="flex flex-1 items-center justify-center gap-2 py-4 min-h-[44px] text-sm font-bold bg-background text-foreground"
      >
        <Phone className="h-4 w-4" />
        直撥電話
      </a>
    </div>
  );
}
