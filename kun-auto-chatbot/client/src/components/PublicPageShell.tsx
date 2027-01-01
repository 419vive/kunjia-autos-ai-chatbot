import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import SeoFooter from "@/components/SeoFooter";
import StickyBookingBar from "@/components/StickyBookingBar";
import "../inner-pages.css";

export type Crumb = { label: string; href?: string };

type PublicPageShellProps = {
  kicker?: string;
  title: string;
  description?: string;
  crumbs?: Crumb[];
  children: ReactNode;
  bookingBar?: boolean;
  vehicleId?: number | string;
  vehicleName?: string;
  hideIntro?: boolean;
};

export function PublicMasthead() {
  return (
    <header className="masthead border-b border-border">
      <div className="container py-2.5 sm:py-4">
        <div className="masthead-meta">
          <a href="tel:0936812818">TEL 0936-812-818</a>
          <span>每日 09:30–20:00</span>
        </div>
        <div className="mt-2 flex items-end justify-between gap-4 sm:mt-3">
          <a href="/" className="min-w-0">
            <span className="font-display block text-2xl leading-none sm:text-3xl">崑家汽車</span>
            <span className="mt-1 hidden text-xs tracking-[0.18em] text-muted-foreground sm:block">KUN MOTORS</span>
          </a>
          <nav className="hidden items-center gap-7 text-sm lg:flex" aria-label="主要選單">
            <a href="/#stock" className="nav-item">在售車輛</a>
            <a href="/about" className="nav-item">關於我們</a>
            <a href="/book-visit" className="nav-item">預約賞車</a>
            <a href="/faq" className="nav-item">常見問題</a>
          </nav>
          <a
            href="https://page.line.me/825oftez"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-line hidden min-h-11 px-4 text-sm md:inline-flex"
          >
            LINE @825oftez
          </a>
          <a
            href="https://page.line.me/825oftez"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 shrink-0 items-center text-sm text-gold md:hidden"
          >
            LINE @825oftez
          </a>
        </div>
        <nav className="mt-2 flex gap-5 overflow-x-auto text-sm lg:hidden" aria-label="主要選單">
          <a href="/#stock" className="nav-item shrink-0">在售車輛</a>
          <a href="/about" className="nav-item shrink-0">關於我們</a>
          <a href="/book-visit" className="nav-item shrink-0">預約賞車</a>
          <a href="/faq" className="nav-item shrink-0">常見問題</a>
        </nav>
      </div>
    </header>
  );
}

export default function PublicPageShell({
  kicker,
  title,
  description,
  crumbs,
  children,
  bookingBar = false,
  vehicleId,
  vehicleName,
  hideIntro = false,
}: PublicPageShellProps) {
  return (
    <div className="public-stage min-h-screen">
      <div className="stage-cover">
        <PublicMasthead />
        {crumbs && crumbs.length > 0 && (
          <div className="border-b border-border">
            <div className="container py-2">
              <nav className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground" aria-label="breadcrumb">
                {crumbs.map((crumb, index) => (
                  <span key={`${crumb.label}-${index}`} className="flex items-center gap-1">
                    {index > 0 && <ChevronRight className="h-3 w-3" aria-hidden="true" />}
                    {crumb.href ? (
                      <a href={crumb.href} className="hover:text-foreground transition-colors">{crumb.label}</a>
                    ) : (
                      <span className="text-foreground">{crumb.label}</span>
                    )}
                  </span>
                ))}
              </nav>
            </div>
          </div>
        )}
        {!hideIntro && (
          <div className="page-intro">
            <div className="container py-8 md:py-12">
              {kicker && <p className="page-kicker">{kicker}</p>}
              <h1 className="page-title font-display">{title}</h1>
              {description && <p className="page-lead">{description}</p>}
            </div>
          </div>
        )}
        {children}
      </div>
      <SeoFooter />
      {bookingBar && <StickyBookingBar vehicleId={vehicleId} vehicleName={vehicleName} />}
    </div>
  );
}
