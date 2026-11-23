import { Link } from "react-router-dom";
import { ArrowUpRight, Check } from "lucide-react";
import Seo from "@/components/Seo";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import CtaBand from "@/components/CtaBand";
import { QuoteButton } from "@/components/CtaButtons";
import { SERVICES } from "@/content/services";

export default function Services() {
  return (
    <>
      <Seo
        title="NDT & Material Analysis Services | PMI, LIBS, OES, Hardness, Ferrite, PT | VTR NDT"
        description="All seven VTR NDT services: PMI/XRF, LIBS, OES, portable hardness, ferrite and liquid penetrant testing, and material verification & traceability across Southeast Texas."
      />
      <PageHero overline="Our Services" title="Testing & Material Analysis" testId="services-hero">
        Seven nondestructive testing and material analysis services for fabrication shops, piping contractors, petrochemical facilities and the oil &amp; gas industry — all currently available.
      </PageHero>

      <nav className="sticky top-[72px] lg:top-[84px] z-40 bg-white/95 backdrop-blur border-b border-gray-200" aria-label="Services">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex gap-1 overflow-x-auto py-2">
          {SERVICES.map((s) => (
            <a key={s.slug} href={`#${s.slug}`} className="whitespace-nowrap rounded px-3 py-2 text-sm font-heading font-medium text-gray-700 hover:text-vtr-black hover:bg-vtr-gold/10 transition-colors" data-testid={`services-jump-${s.slug}`}>
              {s.short}
            </a>
          ))}
        </div>
      </nav>

      <div className="bg-white">
        {SERVICES.map((s, i) => {
          const Icon = s.icon;
          const flip = i % 2 === 1;
          return (
            <section key={s.slug} id={s.slug} className={`scroll-mt-36 ${i % 2 ? "bg-vtr-mist" : "bg-white"}`} data-testid={`service-section-${s.slug}`}>
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20 grid gap-10 lg:grid-cols-2 lg:items-center">
                <Reveal className={flip ? "lg:order-2" : ""}>
                  <div className="relative">
                    <img src={s.image} alt={s.alt} loading="lazy" className="w-full aspect-[3/2] object-cover rounded-md shadow-lg" />
                    <div className={`absolute -bottom-4 ${flip ? "-left-4" : "-right-4"} h-20 w-20 border-b-4 ${flip ? "border-l-4" : "border-r-4"} border-vtr-gold`} aria-hidden />
                  </div>
                </Reveal>
                <Reveal delay={0.08}>
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-md bg-vtr-black"><Icon className="h-6 w-6 text-vtr-bright" strokeWidth={1.6} /></span>
                    <span className="eyebrow text-xs text-vtr-gold">Service {String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <h2 className="mt-4 font-heading text-2xl sm:text-3xl font-bold text-vtr-black">{s.name}</h2>
                  <p className="mt-4 text-gray-700 leading-relaxed">{s.description[0]}</p>
                  <h3 className="mt-6 font-heading text-sm font-semibold uppercase tracking-wider text-vtr-black">Testing capabilities</h3>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {s.capabilities.slice(0, 6).map((c) => (
                      <li key={c} className="flex gap-2 text-sm text-gray-700"><Check className="h-4 w-4 mt-0.5 text-vtr-gold shrink-0" /> {c}</li>
                    ))}
                  </ul>
                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <QuoteButton to={`/quote?service=${s.slug}`} label="Request Service" testId={`service-request-${s.slug}`} />
                    <Link to={`/services/${s.slug}`} className="inline-flex items-center gap-1 font-heading font-semibold text-vtr-black hover:text-vtr-gold transition-colors" data-testid={`service-details-${s.slug}`}>
                      Full details <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </Reveal>
              </div>
            </section>
          );
        })}
      </div>
      <CtaBand prefix="services-final" />
    </>
  );
}
