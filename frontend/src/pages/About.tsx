import { asset } from "@/lib/asset";
import { Link } from "react-router-dom";
import { Award, ClipboardCheck, Compass, Factory } from "lucide-react";
import Seo from "@/components/Seo";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import CtaBand from "@/components/CtaBand";
import { COMPANY_INTRO } from "@/content/site";
import { INDUSTRIES } from "@/content/industries";

const BLOCKS = [
  {
    icon: Award,
    title: "Our Experience",
    text: "VTR brings more than 13 years of industry experience in inspection and material analysis. That experience shapes how we plan testing, select the right method for each component, and communicate results clearly to project teams.",
  },
  {
    icon: ClipboardCheck,
    title: "Our Commitment to Quality",
    text: "Quality means accurate measurements, careful technique and documentation you can rely on. Testing is performed in accordance with applicable procedures and project specifications, and results are reported in a clear, traceable format.",
  },
  {
    icon: Compass,
    title: "Our Approach",
    text: "We start by understanding your specifications, materials and schedule. From there we recommend the appropriate testing method, perform the work efficiently in the shop or field, and deliver organized reports that support your quality records.",
  },
];

export default function About() {
  return (
    <>
      <Seo
        title="About VTR NDT | Victor Technical Resources LLC, Southeast Texas"
        description="Victor Technical Resources LLC (VTR NDT) delivers NDT, material analysis and industrial inspection backed by 13+ years of industry experience in Southeast Texas."
      />
      <PageHero overline="About Us" title="Victor Technical Resources LLC" testId="about-hero" image={asset("/img/ind-refinery.webp")} />
      <section className="bg-white" data-testid="about-intro">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20 grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <Reveal>
            <p className="eyebrow text-xs text-vtr-gold">Who we are</p>
            <p className="mt-4 font-heading text-xl sm:text-2xl leading-relaxed text-vtr-black" data-testid="about-company-intro">{COMPANY_INTRO}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="rounded-md bg-vtr-black p-8 text-white border-l-4 border-vtr-gold">
              <p className="font-heading text-6xl font-bold text-vtr-bright">13+</p>
              <p className="mt-2 font-heading uppercase tracking-wider text-sm">Years of industry experience</p>
              <p className="mt-4 text-sm text-gray-400">Serving fabrication shops, piping contractors, petrochemical facilities and oil &amp; gas operations.</p>
            </div>
          </Reveal>
        </div>
      </section>
      <section className="bg-vtr-mist" data-testid="about-blocks">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20 grid gap-6 lg:grid-cols-3">
          {BLOCKS.map((b, i) => {
            const Icon = b.icon;
            return (
              <Reveal key={b.title} delay={i * 0.08}>
                <article className="h-full rounded-md bg-white p-8 border border-gray-200 border-t-4 border-t-vtr-gold transition-shadow duration-300 hover:shadow-lg" data-testid={`about-${b.title.toLowerCase().replace(/\s+/g, "-")}`}>
                  <Icon className="h-10 w-10 text-vtr-gold" strokeWidth={1.5} />
                  <h2 className="mt-5 font-heading text-xl font-bold text-vtr-black">{b.title}</h2>
                  <p className="mt-3 text-gray-700 leading-relaxed">{b.text}</p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>
      <section className="bg-white" data-testid="about-industries">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <Reveal>
            <div className="flex items-center gap-3"><Factory className="h-8 w-8 text-vtr-gold" strokeWidth={1.5} /><h2 className="font-heading text-2xl sm:text-3xl font-bold uppercase text-vtr-black">Industries We Serve</h2></div>
          </Reveal>
          <div className="mt-8 flex flex-wrap gap-3">
            {INDUSTRIES.map((ind) => (
              <Link key={ind.slug} to={`/industries#${ind.slug}`} className="rounded-full border border-gray-300 px-5 py-2.5 font-heading text-sm font-medium text-vtr-black hover:border-vtr-gold hover:bg-vtr-gold/10 transition-colors" data-testid={`about-industry-${ind.slug}`}>
                {ind.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
      <CtaBand prefix="about-final" />
    </>
  );
}
