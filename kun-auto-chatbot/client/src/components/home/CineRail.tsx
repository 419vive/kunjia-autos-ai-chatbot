const RAIL = [
  { id: "night", label: "夜景" },
  { id: "shop", label: "店面" },
  { id: "stock", label: "看車" },
] as const;

/** Desktop chapter labels. Motion updates the active mark from the lazy chunk. */
export default function CineRail() {
  return (
    <nav className="cine-rail" aria-label="章節進度" data-chapter="night">
      {RAIL.map((item, index) => (
        <span key={item.id} data-rail={item.id} className={index === 0 ? "is-on" : undefined}>
          {item.label}
        </span>
      ))}
    </nav>
  );
}
