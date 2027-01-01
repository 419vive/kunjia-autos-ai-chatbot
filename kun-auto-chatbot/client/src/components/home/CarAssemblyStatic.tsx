const LINE_HREF = "https://page.line.me/825oftez";

export function CarAssemblyFallbackFigure() {
  return (
    <picture>
      <source srcSet="/images/car-assembly-fallback.avif" type="image/avif" />
      <img
        src="/images/car-assembly-fallback.webp"
        width={780}
        height={520}
        loading="lazy"
        decoding="async"
        alt="展示用轎車，組裝完成的示意，不是在售車輛"
      />
    </picture>
  );
}

/** Static assembled-car block. Used on phones, reduced motion, and while the scene chunk loads. */
export default function CarAssemblyStatic() {
  return (
    <section id="car-assembly" className="car-assembly" aria-labelledby="car-assembly-title">
      <div className="car-assembly-pin">
        <div className="car-assembly-copy">
          <p className="car-assembly-kicker">展示動畫</p>
          <h2 id="car-assembly-title" className="font-display">
            整台看過，再交給你。
          </h2>
          <p className="car-assembly-note">展示動畫，實際車輛請看下方庫存</p>
        </div>
        <div className="car-assembly-stage">
          <CarAssemblyFallbackFigure />
        </div>
        <div className="car-assembly-actions">
          <a href="#stock" className="btn-detail">
            看全部在售車
          </a>
          <a href={LINE_HREF} target="_blank" rel="noopener noreferrer" className="btn-line">
            LINE 詢問
          </a>
        </div>
      </div>
    </section>
  );
}
