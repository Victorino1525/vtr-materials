import { CtaCluster } from "@/components/CtaButtons";
import Reveal from "@/components/Reveal";

export default function CtaBand({ prefix, title = "Ready to schedule testing?", text = "Tell us about your project and VTR will follow up with scope, scheduling and a quote." }: { prefix: string; title?: string; text?: string }) {
  return (
    <section className="relative overflow-hidden bg-vtr-black" data-testid={`${prefix}-cta-band`}>
      <div className="absolute -left-10 top-0 h-full w-1/3 bg-vtr-gold/90 [clip-path:polygon(0_0,85%_0,65%_100%,0_100%)] opacity-[0.12]" aria-hidden />
      <div className="absolute left-0 top-0 h-[6px] w-2/5 bg-vtr-gold [clip-path:polygon(0_0,100%_0,96%_100%,0_100%)]" aria-hidden />
      <Reveal className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white uppercase">{title}</h2>
          <p className="mt-4 text-gray-300 text-lg max-w-xl">{text}</p>
        </div>
        <div className="lg:justify-self-end">
          <CtaCluster prefix={prefix} />
        </div>
      </Reveal>
    </section>
  );
}
