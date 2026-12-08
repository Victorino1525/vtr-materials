import { asset } from "@/lib/asset";
import { Link } from "react-router-dom";
import { Cog, ShieldCheck, HardHat, Handshake, ArrowUpRight, MapPin, CheckCircle2 } from "lucide-react";
import Seo from "@/components/Seo";
import Reveal from "@/components/Reveal";
import CtaBand from "@/components/CtaBand";
import { CtaCluster, QuoteButton, OutlineButton } from "@/components/CtaButtons";
import { SERVICES } from "@/content/services";
import { INDUSTRIES } from "@/content/industries";
import { APPROVED_DESCRIPTION, COMPANY_INTRO, SITE } from "@/content/site";

const CREDIBILITY = [
  { icon: Cog, title: "Experience", text: "13+ Years of Industry Experience" },
  { icon: ShieldCheck, title: "Accuracy", text: "Reliable and Traceable Results" },
  { icon: HardHat, title: "Safety", text: "Quality, Compliance, and Integrity" },
  { icon: Handshake, title: "Service", text: "Responsive and Professional Support" },
];

export default function Home() {
  return (
    <>
      <Seo
        title="VTR NDT | NDT Inspection Services & PMI Testing in Southeast Texas"
        description="NDT inspection services in Southeast Texas: PMI/XRF, LIBS, OES, portable hardness, ferrite and liquid penetrant testing plus material verification for Beaumont, Port Arthur and Orange industry."
      />

      {/* HERO — matches approved design */}
      <section className="relative isolate overflow-hidden bg-vtr-black" data-testid="home-hero">
        <img
          src={asset("/img/hero.webp")}
          alt="Refinery towers at sunset behind polished stainless steel piping with a large bolted flange"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-[70%_center]"
          fetchPriority="high"
          width={1264}
          height={848}
        />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(11,11,11,0.96)_0%,rgba(11,11,11,0.86)_34%,rgba(11,11,11,0.35)_62%,rgba(11,11,11,0.05)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-vtr-black/70 to-transparent lg:hidden" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-16 lg:pt-20 lg:pb-20 min-h-[560px] lg:min-h-[620px] flex flex-col justify-center">
          <p className="eyebrow text-sm sm:text-lg lg:text-xl text-vtr-bright animate-rise" data-testid="hero-overline">Non-Destructive Testing</p>
          <h1 className="mt-3 font-heading font-bold uppercase text-white leading-[0.98] text-[44px] sm:text-6xl lg:text-[76px] animate-rise [animation-delay:80ms]" data-testid="hero-title">
            Inspection
            <br />
            Services
          </h1>
          <p className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-gray-200 animate-rise [animation-delay:160ms]" data-testid="hero-description">
            {APPROVED_DESCRIPTION}
          </p>

          <ul className="mt-8 flex flex-wrap items-stretch gap-y-3 animate-rise [animation-delay:240ms]" data-testid="hero-service-icons" aria-label="Primary services">
            {SERVICES.map((s, i) => {
              const Icon = s.icon;
              return (
                <li key={s.slug} className={i > 0 ? "border-l border-white/25" : ""}>
                  <Link
                    to={`/services/${s.slug}`}
                    data-testid={`hero-service-${s.slug}`}
                    className="group flex items-center gap-2 px-3 first:pl-0 py-1 text-white hover:text-vtr-bright transition-colors"
                  >
                    <Icon className="h-7 w-7 text-vtr-bright transition-transform duration-200 group-hover:scale-110" strokeWidth={1.5} />
                    <span className="font-heading text-[13px] font-medium leading-tight max-w-[86px]">{s.short}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-10 flex flex-wrap items-center gap-3 sm:gap-4 animate-rise [animation-delay:320ms]">
            <QuoteButton slanted testId="hero-quote-button" />
            <OutlineButton to="/demo" label="Request a Demo" testId="hero-demo-button" />
            <OutlineButton to="/contact" label="Contact Us" testId="hero-contact-button" className="border-white/60 hover:border-vtr-gold" />
          </div>
        </div>
      </section>

      {/* CREDIBILITY BAND */}
      <section className="bg-white border-b border-gray-200" data-testid="credibility-band">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {CREDIBILITY.map((c, i) => {
            const Icon = c.icon;
            return (
              <Reveal key={c.title} delay={i * 0.06} className={`flex items-center gap-4 py-7 lg:py-9 lg:px-6 ${i > 0 ? "lg:border-l border-gray-200" : "lg:pl-0"} ${i % 2 === 1 ? "sm:pl-6 sm:border-l lg:border-l" : ""} ${i > 0 ? "border-t sm:border-t-0" : ""} ${i > 1 ? "sm:border-t lg:border-t-0" : ""}`}>
                <Icon className="h-11 w-11 text-vtr-gold shrink-0" strokeWidth={1.5} />
                <div data-testid={`credibility-${c.title.toLowerCase()}`}>
                  <h2 className="font-heading text-lg font-bold uppercase text-vtr-black">{c.title}</h2>
                  <p className="text-[15px] text-gray-600">{c.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* FEATURED SERVICES */}
      <section className="relative bg-vtr-black text-white" data-testid="featured-services">
        <div className="absolute left-0 top-0 h-[10px] w-[38%] bg-vtr-gold [clip-path:polygon(0_0,100%_0,97%_100%,0_100%)]" aria-hidden />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <Reveal>
              <p className="eyebrow text-xs text-vtr-bright">What we do</p>
              <h2 className="mt-3 font-heading text-3xl sm:text-4xl lg:text-5xl font-bold uppercase">Featured Services</h2>
              <p className="mt-4 max-w-2xl text-gray-400 text-lg">Seven field-ready testing and material analysis services, all currently available.</p>
            </Reveal>
            <Link to="/services" className="inline-flex items-center gap-2 font-heading font-semibold text-vtr-bright hover:underline underline-offset-8" data-testid="featured-all-services-link">
              View all services <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-12">
            {SERVICES.map((s, i) => {
              const Icon = s.icon;
              const span = i < 2 ? "lg:col-span-6" : i < 5 ? "lg:col-span-4" : "lg:col-span-6";
              return (
                <Reveal key={s.slug} delay={(i % 3) * 0.06} className={span}>
                  <Link
                    to={`/services/${s.slug}`}
                    data-testid={`featured-service-card-${s.slug}`}
                    className="group relative flex h-full min-h-[300px] flex-col justify-end overflow-hidden rounded-md border border-white/10 bg-vtr-charcoal transition-[border-color,transform] duration-300 hover:border-vtr-gold hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-vtr-bright"
                  >
                    <img src={s.image} alt={s.alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-45 transition-[transform,opacity] duration-500 group-hover:scale-105 group-hover:opacity-60" />
                    <div className="absolute inset-0 bg-gradient-to-t from-vtr-black via-vtr-black/70 to-transparent" />
                    <div className="relative p-6">
                      <Icon className="h-9 w-9 text-vtr-bright" strokeWidth={1.5} />
                      <h3 className="mt-4 font-heading text-xl font-semibold">{s.name}</h3>
                      <p className="mt-2 text-sm text-gray-300 max-w-md">{s.summary}</p>
                      <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-vtr-bright">
                        Learn more <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* INDUSTRIES */}
      <section className="bg-vtr-mist" data-testid="industries-preview">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
          <Reveal>
            <p className="eyebrow text-xs text-vtr-gold">Who we support</p>
            <h2 className="mt-3 font-heading text-3xl sm:text-4xl lg:text-5xl font-bold uppercase text-vtr-black">Industries Served</h2>
          </Reveal>
          <div className="mt-10 grid gap-4 grid-cols-2 lg:grid-cols-4">
            {INDUSTRIES.map((ind, i) => (
              <Reveal key={ind.slug} delay={(i % 4) * 0.05}>
                <Link
                  to={`/industries#${ind.slug}`}
                  data-testid={`industry-card-${ind.slug}`}
                  className="group relative block aspect-[4/3] overflow-hidden rounded-md bg-vtr-black focus-visible:outline-2 focus-visible:outline-vtr-gold"
                >
                  <img src={ind.image} alt={ind.alt} loading="lazy" className="h-full w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-vtr-black/90 via-vtr-black/30 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <div className="h-[3px] w-8 bg-vtr-gold mb-2 transition-[width] duration-300 group-hover:w-14" />
                    <h3 className="font-heading text-sm sm:text-base font-semibold text-white">{ind.name}</h3>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* COMPANY INFO */}
      <section className="bg-white" data-testid="company-info">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-24 grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <Reveal>
            <p className="eyebrow text-xs text-vtr-gold">About VTR NDT</p>
            <h2 className="mt-3 font-heading text-3xl sm:text-4xl font-bold uppercase text-vtr-black">Technical precision. Dependable documentation.</h2>
            <p className="mt-6 text-lg leading-relaxed text-gray-700">{COMPANY_INTRO}</p>
            <ul className="mt-6 space-y-2 text-gray-700">
              {["Shop and field testing", "Clear, traceable inspection reports", "Responsive scheduling and communication"].map((t) => (
                <li key={t} className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-vtr-gold" /> {t}</li>
              ))}
            </ul>
            <div className="mt-8">
              <CtaCluster dark={false} prefix="company" />
            </div>
          </Reveal>
          <Reveal delay={0.1} className="relative">
            <div className="absolute -top-4 -left-4 h-24 w-24 border-t-4 border-l-4 border-vtr-gold" aria-hidden />
            <img src={asset("/img/traceability.webp")} alt="Pipe spools marked with heat numbers ready for material verification" loading="lazy" className="relative w-full aspect-[4/3] object-cover rounded-md shadow-xl" />
            <div className="absolute -bottom-6 right-4 sm:right-6 bg-vtr-black text-white p-5 rounded-md shadow-xl max-w-[260px] border-l-4 border-vtr-gold">
              <div className="flex items-center gap-2 text-vtr-bright font-heading font-semibold"><MapPin className="h-4 w-4" /> {SITE.region}</div>
              <p className="mt-1 text-sm text-gray-300">Beaumont · Port Arthur · Orange — and projects outside the region.</p>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBand prefix="home-final" />
    </>
  );
}
