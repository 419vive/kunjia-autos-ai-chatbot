import { useEffect, useId, useState } from "react";
import { getHomeScroller, homeScrollTop } from "./homeScroller";

const LINKS = [
  { href: "#featured", label: "展車" },
  { href: "#stock", label: "在售車輛" },
  { href: "/about", label: "關於我們" },
  { href: "/book-visit", label: "預約賞車" },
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
      <header className={`masthead${scrolled || open ? " is-scrolled" : ""}${open ? " is-open" : ""}`}>
        <div className="masthead-bar">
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

          <a href="/" className="masthead-brand">
            <span className="font-display">崑家汽車</span>
          </a>

          <nav className="masthead-links hidden lg:flex" aria-label="主要選單">
            {LINKS.map((link) => (
              <a key={link.href} href={link.href} className="nav-item">
                {link.label}
              </a>
            ))}
          </nav>

          <div className="masthead-contact">
            <a href="tel:0936812818" className="masthead-phone tabular-nums">
              0936-812-818
            </a>
            <span className="masthead-hours">每日 09:30–20:00</span>
            <a
              href={LINE_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-line masthead-line hidden md:inline-flex"
            >
              LINE @825oftez
            </a>
          </div>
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
            {LINKS.map((link) => (
              <a key={link.href} href={link.href} className="nav-drawer-link" onClick={close}>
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
