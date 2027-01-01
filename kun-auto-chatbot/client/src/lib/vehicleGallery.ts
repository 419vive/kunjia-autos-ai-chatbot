/** Listing-photo helpers for the single-vehicle gallery. Photos stay on 8891 URLs. */

export function parseListingPhotos(raw: unknown): string[] {
  if (!raw) return [];
  const text = String(raw);
  if (text.startsWith("[")) {
    try {
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) return [];
      return parsed.map((url) => String(url).trim()).filter(Boolean);
    } catch {
      return [];
    }
  }
  return text.split("|").map((url) => url.trim()).filter(Boolean);
}

export function wrapPhotoIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  return ((index % total) + total) % total;
}

export function vehiclePhotoAlt(modelName: string, index: number): string {
  const name = modelName.trim() || "車輛";
  return `${name} 照片 ${index + 1}`;
}

export function photoCounterLabel(index: number, total: number): string {
  if (total <= 0) return "0/0";
  return `${wrapPhotoIndex(index, total) + 1}/${total}`;
}

export function canGalleryAutoAdvance(opts: {
  photoCount: number;
  desktop: boolean;
  reducedMotion: boolean;
  paused: boolean;
}): boolean {
  return opts.photoCount > 1 && opts.desktop && !opts.reducedMotion && !opts.paused;
}

export function isDesktopGalleryViewport(
  media: { matches: boolean } | null = typeof window === "undefined"
    ? null
    : window.matchMedia("(pointer: fine) and (min-width: 1024px)"),
): boolean {
  return Boolean(media?.matches);
}

export function newestAvailableId(
  items: Array<{ id: number; status?: string | null; createdAt?: string | Date | null }>,
): number | null {
  const available = items.filter((item) => (item.status ?? "available") === "available");
  if (available.length === 0) return null;
  return [...available].sort((a, b) => {
    const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return bTime - aTime || b.id - a.id;
  })[0].id;
}
