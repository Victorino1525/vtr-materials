import { asset } from "@/lib/asset";
import { Link } from "react-router-dom";
import Seo from "@/components/Seo";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import CtaBand from "@/components/CtaBand";
import { QuoteButton } from "@/components/CtaButtons";
import { INDUSTRIES } from "@/content/industries";
import { serviceBySlug } from "@/content/services";

export default function Industries() {
  return (
    <>
      <Seo
        title="Industries Served | Oil & Gas, Petrochemical, Refineries, Fabrication | VTR NDT"
        description="NDT and material verification for oil & gas, petrochemical, refineries, industrial fabrication, piping & mechanical contractors, construction, manufacturing and turnarounds in Southeast Texas."
      />
      <PageHero overline="Industries Served" title="Built for Industrial Work" image={asset("/img/ind-petrochem.webp")} testId="industries-hero">
        Testing and documentation that fit the pace and quality expectations of Gulf Coast industry.
      </PageHero>
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20 grid gap-6 md:grid-cols-2">
          {INDUSTRIES.map((ind, i) => (
            <Reveal key={ind.slug} delay={(i % 2) * 0.08}>
              <article id={ind.slug} className="scroll-mt-32 group h-full overflow-hidden rounded-md border border-gray-200 bg-white transition-[box-shadow,border-color] duration-300 hover:shadow-xl hover:border-vtr-gold" data-testid={`industry-section-${ind.slug}`}>
                <div className="relative aspect-[16/8] overflow-hidden bg-vtr-black">
                  <img src={ind.image} alt={ind.alt} loading="lazy" className="h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-vtr-black/80 to-transparent" />
                  <h2 className="absolute bottom-4 left-5 font-heading text-2xl font-bold text-white">{ind.name}</h2>
                </div>
                <div className="p-6">
                  <p className="text-gray-700 leading-relaxed">{ind.summary}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {ind.services.map((slug) => {
                      const s = serviceBySlug(slug);
                      return s ? (
                        <Link key={slug} to={`/services/${slug}`} className="rounded bg-vtr-mist border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-800 hover:border-vtr-gold transition-colors" data-testid={`industry-${ind.slug}-service-${slug}`}>
                          {s.short}
                        </Link>
                      ) : null;
                    })}
                  </div>
                  <div className="mt-6">
                    <QuoteButton to="/quote" label="Request a Quote" testId={`industry-${ind.slug}-quote`} className="px-4 py-2.5 text-sm" />
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
      <CtaBand prefix="industries-final" />
    </>
  );
}
