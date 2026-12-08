import { asset } from "@/lib/asset";
import type { ReactNode } from "react";

/** Dark image banner used at the top of inner pages. */
export default function PageHero({ overline, title, children, image = asset("/img/hero.webp"), testId }: { overline: string; title: string; children?: ReactNode; image?: string; testId: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-vtr-black" data-testid={testId}>
      <img src={image} alt="" aria-hidden className="absolute inset-0 -z-10 h-full w-full object-cover object-right opacity-70" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(11,11,11,0.97)_0%,rgba(11,11,11,0.88)_45%,rgba(11,11,11,0.45)_100%)]" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
        <p className="eyebrow text-xs sm:text-sm text-vtr-bright animate-rise">{overline}</p>
        <div className="mt-3 h-[3px] w-16 bg-vtr-gold origin-left animate-sweep" />
        <h1 className="mt-5 max-w-3xl font-heading text-4xl sm:text-5xl lg:text-[56px] font-bold uppercase leading-[1.02] text-white animate-rise">{title}</h1>
        {children ? <div className="mt-5 max-w-2xl text-base sm:text-lg text-gray-300 leading-relaxed animate-rise">{children}</div> : null}
      </div>
    </section>
  );
}
