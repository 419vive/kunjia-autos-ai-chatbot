import { useState, useEffect } from "react";
import { X, MessageCircle } from "lucide-react";

interface ProactiveChatTriggerProps {
  /** Delay in ms before showing the trigger */
  delay?: number;
  /** Message to display */
  message?: string;
  /** CTA label */
  ctaLabel?: string;
  /** Where to link (default: LINE) */
  ctaHref?: string;
  /** Vehicle name for context */
  vehicleName?: string;
}

/**
 * Proactive chat nudge that appears after user browses for a while.
 * Slides in from the bottom-left with a helpful suggestion.
 *
 * Only shows once per session per page to avoid annoyance.
 */
export default function ProactiveChatTrigger({
  delay = 15000,
  message,
  ctaLabel = "LINE 問問阿家",
  ctaHref = "https://page.line.me/825oftez",
  vehicleName,
}: ProactiveChatTriggerProps) {
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const defaultMessage = vehicleName
    ? `看了 ${vehicleName} 有什麼疑問嗎？阿家幫你解答！`
    : "需要幫你算貸款或推薦適合的車嗎？";

  useEffect(() => {
    // Only show once per session
    const key = `kun-proactive-${vehicleName || "home"}`;
    if (sessionStorage.getItem(key)) return;

    let onScroll: (() => void) | undefined;
    const reveal = () => {
      setShow(true);
      sessionStorage.setItem(key, "1");
    };
    const timer = setTimeout(() => {
      if (window.scrollY < 160) {
        onScroll = () => {
          if (window.scrollY >= 160) {
            reveal();
            if (onScroll) window.removeEventListener("scroll", onScroll);
          }
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        return;
      }
      reveal();
    }, delay);

    return () => {
      clearTimeout(timer);
      if (onScroll) window.removeEventListener("scroll", onScroll);
    };
  }, [delay, vehicleName]);

  if (!show || dismissed) return null;

  return (
    <div className="fixed bottom-24 md:bottom-20 left-4 z-40 max-w-[280px] animate-in slide-in-from-bottom-4 duration-500">
      <div className="overflow-hidden border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-3 py-2">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center bg-foreground text-xs text-primary-foreground">阿</div>
            <span className="text-xs font-medium">高雄阿家</span>
          </div>
          <button
            onClick={() => setDismissed(true)}
            className="min-h-11 min-w-11 p-1 text-muted-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="px-4 py-3">
          <p className="text-sm leading-relaxed text-foreground">{message || defaultMessage}</p>
        </div>
        <div className="flex gap-2 px-4 pb-3">
          <a
            href={ctaHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 flex-1 items-center justify-center gap-1.5 bg-line px-3 text-xs font-medium text-line-foreground"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            {ctaLabel}
          </a>
          <a
            href="/book-visit"
            className="flex min-h-11 items-center justify-center border border-foreground px-3 text-xs font-medium"
          >
            預約看車
          </a>
        </div>
      </div>
    </div>
  );
}
