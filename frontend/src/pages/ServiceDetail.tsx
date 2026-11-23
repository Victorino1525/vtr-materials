import { Link, Navigate, useParams } from "react-router-dom";
import { Check, Info, ArrowLeft, ArrowRight } from "lucide-react";
import Seo from "@/components/Seo";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import CtaBand from "@/components/CtaBand";
import { CtaCluster } from "@/components/CtaButtons";
import { SERVICES, serviceBySlug } from "@/content/services";

export default function ServiceDetail() {
  const { slug } = useParams();
  const s = serviceBySlug(slug);
  if (!s) return <Navigate to="/services" replace />;
  const idx = SERVICES.indexOf(s);
  const next = SERVICES[(idx + 1) % SERVICES.length];
  const Icon = s.icon;
  return (
    <>
      <Seo title={`${s.seoTitle}`} description={s.seoDescription} />
      <PageHero overline={`Service ${String(idx + 1).padStart(2, "0")} of 07`} title={s.name} image={s.image} testId="service-detail-hero">
        {s.summary}
      </PageHero>
      <section className="bg-white" data-testid={`service-detail-${s.slug}`}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 grid gap-12 lg:grid-cols-[1.3fr_1fr]">
          <Reveal>
            <Link to="/services" className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-vtr-black" data-testid="service-back-link"><ArrowLeft className="h-4 w-4" /> All services</Link>
            <div className="mt-6 flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-md bg-vtr-black"><Icon className="h-6 w-6 text-vtr-bright" strokeWidth={1.6} /></span>
              <h2 className="font-heading text-2xl font-bold text-vtr-black">Overview</h2>
            </div>
            {s.description.map((p) => (
              <p key={p.slice(0, 20)} className="mt-4 text-gray-700 leading-relaxed text-lg">{p}</p>
            ))}
            <h2 className="mt-10 font-heading text-xl font-bold text-vtr-black uppercase">Testing capabilities</h2>
            <div className="mt-2 h-[3px] w-12 bg-vtr-gold" />
            <ul className="mt-5 grid gap-3 sm:grid-cols-2" data-testid="service-capabilities">
              {s.capabilities.map((c) => (
                <li key={c} className="flex gap-3 rounded-md border border-gray-200 bg-vtr-mist px-4 py-3 text-sm text-gray-800"><Check className="h-4 w-4 mt-0.5 text-vtr-gold shrink-0" /> {c}</li>
              ))}
            </ul>
            {s.note ? (
              <div className="mt-6 flex gap-3 rounded-md border-l-4 border-vtr-gold bg-vtr-gold/10 p-4 text-sm text-gray-800" data-testid="service-note">
                <Info className="h-5 w-5 text-vtr-gold shrink-0" /> {s.note}
              </div>
            ) : null}
          </Reveal>
          <Reveal delay={0.1}>
            <div className="lg:sticky lg:top-28 space-y-6">
              <img src={s.image} alt={s.alt} className="w-full aspect-[4/3] object-cover rounded-md shadow-lg" />
              <div className="rounded-md bg-vtr-black p-6 text-white">
                <h2 className="font-heading text-lg font-semibold">Typical applications</h2>
                <ul className="mt-4 space-y-2.5" data-testid="service-applications">
                  {s.applications.map((a) => (
                    <li key={a} className="flex gap-2 text-sm text-gray-300"><span className="mt-2 h-1.5 w-1.5 bg-vtr-bright shrink-0" /> {a}</li>
                  ))}
                </ul>
                <div className="mt-6 pt-6 border-t border-white/10">
                  <CtaCluster prefix="service-detail" service={s.slug} />
                </div>
              </div>
              <Link to={`/services/${next.slug}`} className="group flex items-center justify-between rounded-md border border-gray-200 p-4 hover:border-vtr-gold transition-colors" data-testid="service-next-link">
                <span><span className="block text-xs text-gray-500">Next service</span><span className="font-heading font-semibold">{next.name}</span></span>
                <ArrowRight className="h-5 w-5 text-vtr-gold transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
      <CtaBand prefix="service-final" title={`Need ${s.short} testing?`} />
    </>
  );
}
