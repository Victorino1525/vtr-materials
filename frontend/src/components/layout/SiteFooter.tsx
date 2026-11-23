import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Globe } from "lucide-react";
import { Logo } from "@/components/layout/SiteHeader";
import { NAV, SITE } from "@/content/site";
import { SERVICES } from "@/content/services";
import { useSiteConfig, telHref } from "@/lib/useSiteConfig";

export default function SiteFooter() {
  const { email, phone, website } = useSiteConfig();
  return (
    <footer className="bg-vtr-black text-gray-300 border-t-4 border-vtr-gold" data-testid="site-footer">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr_1.2fr]">
        <div className="space-y-5">
          <Logo light compact />
          <p className="text-sm leading-relaxed text-gray-400 max-w-xs">
            Nondestructive testing, positive material identification and material analysis for industrial fabrication, piping, petrochemical and oil &amp; gas.
          </p>
        </div>
        <div>
          <h2 className="eyebrow text-xs text-vtr-bright mb-4">Company</h2>
          <ul className="space-y-2.5 text-sm">
            {NAV.map((n) => (
              <li key={n.to}>
                <Link to={n.to} className="hover:text-vtr-bright transition-colors" data-testid={`footer-link-${n.label.toLowerCase()}`}>{n.label}</Link>
              </li>
            ))}
            <li><Link to="/status" className="hover:text-vtr-bright transition-colors" data-testid="footer-link-status">Check Request Status</Link></li>
            <li><Link to="/privacy" className="hover:text-vtr-bright transition-colors" data-testid="footer-link-privacy">Privacy Policy</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="eyebrow text-xs text-vtr-bright mb-4">Services</h2>
          <ul className="space-y-2.5 text-sm">
            {SERVICES.map((s) => (
              <li key={s.slug}>
                <Link to={`/services/${s.slug}`} className="hover:text-vtr-bright transition-colors" data-testid={`footer-service-${s.slug}`}>{s.short === "PT" ? "Liquid Penetrant (PT)" : s.short}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="eyebrow text-xs text-vtr-bright mb-4">Contact</h2>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-2"><MapPin className="h-4 w-4 mt-0.5 text-vtr-gold shrink-0" /> {SITE.region}</li>
            <li><a href={`mailto:${email}`} className="flex gap-2 hover:text-vtr-bright" data-testid="footer-email-link"><Mail className="h-4 w-4 mt-0.5 text-vtr-gold" /> {email}</a></li>
            <li>
              {phone ? (
                <a href={telHref(phone)} className="flex gap-2 hover:text-vtr-bright" data-testid="footer-phone-link"><Phone className="h-4 w-4 mt-0.5 text-vtr-gold" /> {phone}</a>
              ) : (
                <span className="flex gap-2 text-gray-500" data-testid="footer-phone-placeholder"><Phone className="h-4 w-4 mt-0.5 text-vtr-gold" /> Phone number coming soon</span>
              )}
            </li>
            <li className="flex gap-2"><Globe className="h-4 w-4 mt-0.5 text-vtr-gold" /> {website}</li>
          </ul>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link to="/quote" className="gold-gradient px-4 py-2 text-sm font-heading font-semibold text-vtr-black rounded-md" data-testid="footer-quote-button">Request a Quote</Link>
            <Link to="/demo" className="px-4 py-2 text-sm font-heading font-semibold border border-vtr-gold text-vtr-bright rounded-md hover:bg-vtr-gold/10 transition-colors" data-testid="footer-demo-button">Request a Demo</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-5 text-xs text-gray-500 flex flex-col sm:flex-row gap-2 justify-between">
          <span>© {new Date().getFullYear()} {SITE.legalName}. All rights reserved.</span>
          <span>Serving {SITE.region} — Beaumont · Port Arthur · Orange</span>
        </div>
      </div>
    </footer>
  );
}
