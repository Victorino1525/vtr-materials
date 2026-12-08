import { asset } from "@/lib/asset";
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, ChevronRight, Mail, Phone } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { NAV } from "@/content/site";
import { useSiteConfig, telHref } from "@/lib/useSiteConfig";
import { cn } from "@/lib/utils";

export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-3 sm:gap-4 shrink-0" data-testid="header-logo-link" aria-label="VTR NDT — Victor Technical Resources LLC home">
      <img
        src={asset(light ? "/img/vtr-logo-light.png" : "/img/vtr-logo.png")}
        alt="VTR logo"
        width={716}
        height={199}
        className={cn("w-auto", compact ? "h-8" : "h-9 sm:h-11 lg:h-12")}
      />
      <span className={cn("h-10 w-[2px] bg-vtr-gold", compact && "h-8")} aria-hidden />
      <span
        className={cn(
          "font-heading font-semibold uppercase leading-[1.05] tracking-tight",
          light ? "text-white" : "text-vtr-black",
          compact ? "text-[11px]" : "text-[11px] sm:text-sm lg:text-[15px]",
        )}
      >
        Victor Technical
        <br />
        Resources LLC
      </span>
    </Link>
  );
}

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { email, phone } = useSiteConfig();
  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-200 shadow-[0_1px_0_rgba(0,0,0,0.02)]" data-testid="site-header">
      <div className="mx-auto flex h-[72px] lg:h-[84px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav className="hidden lg:flex items-center gap-8" aria-label="Main">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === "/"}
              data-testid={`nav-link-${n.label.toLowerCase()}`}
              className={({ isActive }) =>
                cn(
                  "relative py-2 font-heading text-[15px] font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vtr-gold",
                  "after:absolute after:left-0 after:-bottom-1 after:h-[3px] after:w-full after:rounded-full after:bg-vtr-gold after:origin-left after:transition-transform after:duration-300",
                  isActive ? "text-vtr-gold after:scale-x-100" : "text-vtr-black hover:text-vtr-gold after:scale-x-0 hover:after:scale-x-100",
                )
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {phone ? (
            <a
              href={telHref(phone)}
              data-testid="header-phone-link"
              aria-label={`Call VTR at ${phone}`}
              className="inline-flex items-center gap-2 rounded-md px-2 sm:px-3 py-2.5 font-heading text-[15px] font-semibold text-vtr-black hover:text-vtr-gold transition-colors focus-visible:outline-2 focus-visible:outline-vtr-gold"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-vtr-black text-vtr-bright"><Phone className="h-4 w-4" /></span>
              <span className="hidden xl:inline">{phone}</span>
            </a>
          ) : null}
          <Link
            to="/quote"
            data-testid="header-quote-button"
            className="hidden sm:inline-flex items-center gold-gradient px-5 py-3 font-heading text-[15px] font-semibold text-vtr-black shadow-sm rounded-md transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vtr-black"
          >
            Request a Quote
          </Link>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-md border border-gray-200 text-vtr-black hover:border-vtr-gold transition-colors"
              aria-label="Open menu"
              data-testid="mobile-menu-button"
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-[86vw] max-w-sm bg-vtr-black text-white border-l border-vtr-gold/40 p-0" data-testid="mobile-menu">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <div className="p-6 border-b border-white/10">
                <Logo light compact />
              </div>
              <nav className="flex flex-col p-4" aria-label="Mobile">
                {NAV.map((n) => (
                  <NavLink
                    key={n.to}
                    to={n.to}
                    end={n.to === "/"}
                    onClick={() => setOpen(false)}
                    data-testid={`mobile-nav-link-${n.label.toLowerCase()}`}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center justify-between px-3 py-3.5 font-heading text-base font-semibold border-l-2 transition-colors",
                        isActive ? "border-vtr-gold text-vtr-bright bg-white/5" : "border-transparent text-white hover:text-vtr-bright",
                      )
                    }
                  >
                    {n.label}
                    <ChevronRight className="h-4 w-4 opacity-50" />
                  </NavLink>
                ))}
              </nav>
              <div className="flex flex-col gap-3 px-6 pt-2">
                <Link to="/quote" onClick={() => setOpen(false)} data-testid="mobile-quote-button" className="gold-gradient text-center py-3 font-heading font-semibold text-vtr-black rounded-md">
                  Request a Quote
                </Link>
                <Link to="/demo" onClick={() => setOpen(false)} data-testid="mobile-demo-button" className="text-center py-3 font-heading font-semibold border border-vtr-gold text-vtr-bright rounded-md">
                  Request a Demo
                </Link>
              </div>
              <div className="mt-8 px-6 space-y-3 text-sm text-gray-300">
                <a href={`mailto:${email}`} className="flex items-center gap-2 hover:text-vtr-bright" data-testid="mobile-email-link">
                  <Mail className="h-4 w-4 text-vtr-gold" /> {email}
                </a>
                {phone ? (
                  <a href={telHref(phone)} className="flex items-center gap-2 hover:text-vtr-bright" data-testid="mobile-phone-link">
                    <Phone className="h-4 w-4 text-vtr-gold" /> {phone}
                  </a>
                ) : null}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
