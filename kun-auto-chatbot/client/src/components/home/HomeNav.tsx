import { useEffect, useId, useState } from "react";
import { getHomeScroller, homeScrollTop } from "./homeScroller";
import { Phone } from "lucide-react";

const LINKS = [
  { href: "#featured", label: "展車" },
  { href: "#stock", label: "在售車輛" },
  { href: "/about", label: "關於我們" },
  { href: "/book-visit", label: "到店看車" },
  { href: "/loan-calculator", label: "貸款試算" },
] as const;

const LINE_HREF = "https://page.line.me/825oftez";

export default function HomeNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    const target = getHomeScroller();
    const onScroll = () => setScrolled(homeScrollTop(target) > 18);
    onScroll();
    target.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      target.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const stage = document.querySelector<HTMLElement>(".home-stage");
    const previous = stage?.style.overflowY ?? "";
    if (stage) stage.style.overflowY = "hidden";
    const previousBody = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const first = document.querySelector<HTMLElement>(".nav-drawer a");
    first?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      if (stage) stage.style.overflowY = previous;
      document.body.style.overflow = previousBody;
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <header className={`masthead masthead-showroom${scrolled || open ? " is-scrolled" : ""}${open ? " is-open" : ""}`}>
        <div className="masthead-bar">
          <a href="/" className="masthead-brand">
            <span className="masthead-logo-icon fx-metal" aria-hidden="true">崑</span>
            <span className="masthead-logo-text">
              <span className="font-display">崑家汽車</span>
              <span className="masthead-subtitle">KUN MOTORS</span>
            </span>
          </a>

          <nav className="masthead-links hidden lg:flex" aria-label="主要選單">
            {LINKS.map((link, i) => (
              <a key={`${link.href}-${i}`} href={link.href} className="nav-item">
                {link.label}
              </a>
            ))}
          </nav>

          <div className="masthead-contact">
            <a href="tel:0936812818" className="masthead-phone tabular-nums">
              <Phone className="h-4 w-4 mr-1.5" />
              0936-812-818
            </a>
            <a
              href={LINE_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="masthead-line-btn"
              data-magnetic=""
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63h2.386c.349 0 .63.285.63.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63.349 0 .631.285.631.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
              </svg>
              LINE 詢問
            </a>
          </div>

          <button
            type="button"
            className="nav-toggle lg:hidden"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? "關閉選單" : "開啟選單"}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="nav-toggle-bars" aria-hidden="true">
              <span />
              <span />
            </span>
            <span className="nav-toggle-label">{open ? "關閉" : "選單"}</span>
          </button>
        </div>
      </header>

      <div
        className={`nav-drawer${open ? " is-open" : ""}`}
        id={menuId}
        aria-hidden={!open}
      >
        <button type="button" className="nav-drawer-scrim" aria-label="關閉選單" onClick={close} />
        <div className="nav-drawer-panel" role="dialog" aria-modal="true" aria-label="選單">
          <nav className="nav-drawer-links" aria-label="手機選單">
            {LINKS.map((link, i) => (
              <a key={`${link.href}-${i}`} href={link.href} className="nav-drawer-link" onClick={close}>
                {link.label}
              </a>
            ))}
          </nav>
          <div className="nav-drawer-meta">
            <a href="tel:0936812818" className="tabular-nums" onClick={close}>
              0936-812-818
            </a>
            <p>每日 09:30–20:00</p>
            <a
              href={LINE_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-line"
              onClick={close}
            >
              LINE @825oftez
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
