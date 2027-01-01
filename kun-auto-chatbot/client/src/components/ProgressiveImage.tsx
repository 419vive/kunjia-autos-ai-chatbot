import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";

/**
 * Progressive image loader with blur-up effect.
 * Shows a blurred low-res placeholder while the full image loads,
 * then cross-fades to the sharp image.
 */
export function ProgressiveImage({
  src,
  alt,
  className,
  containerClassName,
  aspectRatio = "16/10",
  fallback,
  onLoad,
  reveal = true,
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  aspectRatio?: string;
  fallback?: React.ReactNode;
  onLoad?: (img: HTMLImageElement) => void;
  /** Keep the gray placeholder up while a later listing photo is still being chosen. */
  reveal?: boolean;
  /** First visible photo when it is the LCP candidate. */
  priority?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  // Reset state when src changes (e.g., photo carousel swipe)
  useEffect(() => {
    setLoaded(false);
    setError(false);

    // Check if the image is already cached by the browser
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
      onLoad?.(imgRef.current);
    }
  }, [src, onLoad]);

  if (error && fallback) {
    return <>{fallback}</>;
  }

  return (
    <div
      className={cn("relative overflow-hidden", containerClassName)}
      style={{ aspectRatio }}
    >
      {/* Blur placeholder: solid color shimmer */}
      <div
        className={cn(
          "absolute inset-0 bg-muted transition-opacity duration-500",
          loaded && reveal ? "opacity-0" : "opacity-100 animate-pulse"
        )}
      />

      {/* Actual image */}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        onLoad={(event) => {
          setLoaded(true);
          onLoad?.(event.currentTarget);
        }}
        onError={() => setError(true)}
        className={cn(
          "h-full w-full object-cover transition-opacity duration-500",
          loaded && reveal ? "opacity-100" : "opacity-0",
          className
        )}
      />
    </div>
  );
}
