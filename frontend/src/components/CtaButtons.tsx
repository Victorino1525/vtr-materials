import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vtr-bright";

export function QuoteButton({ to = "/quote", label = "Request a Quote", testId, slanted = false, className }: { to?: string; label?: string; testId: string; slanted?: boolean; className?: string }) {
  return (
    <Link
      to={to}
      data-testid={testId}
      className={cn(
        "group inline-flex items-center justify-center gap-2 gold-gradient font-heading font-semibold text-vtr-black shadow-[0_8px_24px_-10px_rgba(212,160,0,0.7)] transition-[transform,box-shadow,filter] duration-200 hover:-translate-y-0.5 hover:brightness-105",
        slanted ? "slant-btn px-9 py-4 text-lg" : "rounded-md px-6 py-3.5 text-base",
        focus,
        className,
      )}
    >
      {label}
      <ChevronRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
    </Link>
  );
}

export function OutlineButton({ to, label, testId, dark = true, className }: { to: string; label: string; testId: string; dark?: boolean; className?: string }) {
  return (
    <Link
      to={to}
      data-testid={testId}
      className={cn(
        "inline-flex items-center justify-center rounded-md px-6 py-3.5 font-heading font-semibold text-base border-2 transition-[background-color,color,border-color] duration-200",
        dark ? "border-vtr-gold text-white hover:bg-vtr-gold hover:text-vtr-black" : "border-vtr-black text-vtr-black hover:bg-vtr-black hover:text-white",
        focus,
        className,
      )}
    >
      {label}
    </Link>
  );
}

/** Quote / Demo / Contact cluster, used throughout the site. */
export function CtaCluster({ dark = true, prefix, service }: { dark?: boolean; prefix: string; service?: string }) {
  const q = service ? `?service=${service}` : "";
  return (
    <div className="flex flex-wrap items-center gap-3 sm:gap-4">
      <QuoteButton to={`/quote${q}`} testId={`${prefix}-quote-button`} />
      <OutlineButton to={`/demo${q}`} label="Request a Demo" testId={`${prefix}-demo-button`} dark={dark} />
      <Link
        to="/contact"
        data-testid={`${prefix}-contact-button`}
        className={cn("inline-flex items-center gap-1 px-3 py-3 font-heading font-semibold underline-offset-8 hover:underline decoration-vtr-gold decoration-2", dark ? "text-white" : "text-vtr-black", focus)}
      >
        Contact Us <ChevronRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
