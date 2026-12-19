import { useState, useEffect } from "react";
import { X, Play } from "lucide-react";

interface VideoShowcaseNudgeProps {
  vehicleName: string;
  delay?: number;
  onWatchClick: () => void;
}

/**
 * Floating nudge that appears after a user has been browsing a vehicle for 20s+.
 * Encourages them to watch the auto-generated showcase video.
 * Only shows once per session per vehicle.
 */
export default function VideoShowcaseNudge({
  vehicleName,
  delay = 20000,
  onWatchClick,
}: VideoShowcaseNudgeProps) {
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const key = `kun-video-nudge-${vehicleName}`;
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
    <div className="fixed bottom-24 md:bottom-20 right-4 z-40 max-w-[260px] animate-in slide-in-from-bottom-4 duration-500">
      <div className="relative overflow-hidden border border-border bg-card">
        <button
          onClick={() => setDismissed(true)}
          className="absolute top-2 right-2 z-10 min-h-11 min-w-11 p-1 text-muted-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>

        <div className="px-4 py-3">
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center bg-foreground">
              <Play className="h-4 w-4 fill-primary-foreground text-primary-foreground" />
            </div>
            <p className="pr-8 text-sm font-medium leading-tight">
              看 {vehicleName} 的精選影片？
            </p>
          </div>
          <p className="mb-3 text-xs text-muted-foreground">
            15秒快速瀏覽車況、照片、規格
          </p>
          <button
            onClick={() => {
              setDismissed(true);
              onWatchClick();
            }}
            className="flex min-h-11 w-full items-center justify-center gap-1.5 bg-primary px-3 text-sm font-medium text-primary-foreground"
          >
            <Play className="h-3.5 w-3.5 fill-primary-foreground" />
            播放影片
          </button>
        </div>
      </div>
    </div>
  );
}
