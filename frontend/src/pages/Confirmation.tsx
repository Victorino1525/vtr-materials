import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import Seo from "@/components/Seo";
import { useSiteConfig } from "@/lib/useSiteConfig";

const COPY = {
  quote: { title: "Quote request received", next: "VTR will review your project details and follow up with scope, scheduling and pricing." },
  demo: { title: "Demo request received", next: "Your request is pending review — it is not a confirmed appointment yet. You'll be emailed when it's approved or if another time is proposed." },
  contact: { title: "Message sent", next: "Thank you for reaching out. VTR will respond as soon as possible." },
} as const;

export default function Confirmation() {
  const [params] = useSearchParams();
  const { email } = useSiteConfig();
  const type = (params.get("type") as keyof typeof COPY) || "quote";
  const copy = COPY[type] ?? COPY.quote;
  const ref = params.get("ref") ?? "";
  return (
    <>
      <Seo title={`${copy.title} | VTR NDT`} description="Submission confirmation." noindex />
      <section className="bg-vtr-mist">
        <div className="mx-auto max-w-2xl px-4 py-16 sm:py-24">
          <div className="rounded-md bg-white border border-gray-200 border-t-4 border-t-vtr-gold p-8 sm:p-10 text-center shadow-sm animate-rise" data-testid="confirmation-card">
            <CheckCircle2 className="mx-auto h-14 w-14 text-vtr-gold" strokeWidth={1.5} />
            <h1 className="mt-4 font-heading text-3xl font-bold text-vtr-black" data-testid="confirmation-title">{copy.title}</h1>
            {ref ? (
              <div className="mt-6">
                <p className="text-sm uppercase tracking-widest text-gray-500">Your reference number</p>
                <p className="mt-2 inline-block rounded bg-vtr-black px-5 py-3 font-mono text-xl sm:text-2xl font-semibold tracking-wider text-vtr-bright" data-testid="confirmation-reference">{ref}</p>
              </div>
            ) : null}
            <p className="mt-6 text-gray-700">{copy.next}</p>
            <p className="mt-4 text-sm text-gray-500">Questions? Email <a href={`mailto:${email}`} className="text-vtr-black underline" data-testid="confirmation-email-link">{email}</a> and include your reference number.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/" className="rounded-md border-2 border-vtr-black px-5 py-2.5 font-heading font-semibold hover:bg-vtr-black hover:text-white transition-colors" data-testid="confirmation-home-link">Back to Home</Link>
              <Link to="/services" className="gold-gradient rounded-md px-5 py-2.5 font-heading font-semibold text-vtr-black" data-testid="confirmation-services-link">Explore Services</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
