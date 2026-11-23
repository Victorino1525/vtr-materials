import { Link, useLocation, useSearchParams } from "react-router-dom";
import { CheckCircle2, MailCheck, MailWarning } from "lucide-react";
import Seo from "@/components/Seo";
import type { SubmissionReceipt } from "@/lib/types";
import { useSiteConfig } from "@/lib/useSiteConfig";

const COPY = {
  quote: { title: "Quote request received", next: "VTR will review your project details and follow up with scope, scheduling and pricing." },
  demo: { title: "Demo request received", next: "Your request is pending review — it is not a confirmed appointment yet. You'll be emailed when it's approved or if another time is proposed." },
  contact: { title: "Message sent", next: "Thank you for reaching out. VTR will respond as soon as possible." },
} as const;

function emailLine(r: SubmissionReceipt | undefined) {
  if (!r) return null;
  if (r.business_email_status === "not_configured")
    return { ok: false, text: "Your request is saved. Email notifications are awaiting setup, so no confirmation email was sent — VTR will still see your request in the dashboard." };
  if (r.customer_email_status === "sent") return { ok: true, text: "A confirmation email has been sent to you." };
  if (r.customer_email_status === "not_applicable") return r.business_email_status === "sent" ? { ok: true, text: "Your message was forwarded to VTR." } : { ok: false, text: "Your message is saved; email forwarding is temporarily unavailable." };
  return { ok: false, text: "Your request is saved, but the confirmation email could not be sent right now. Keep your reference number for your records." };
}

export default function Confirmation() {
  const [params] = useSearchParams();
  const { state } = useLocation() as { state: SubmissionReceipt | null };
  const { email } = useSiteConfig();
  const type = (params.get("type") as keyof typeof COPY) || "quote";
  const copy = COPY[type] ?? COPY.quote;
  const ref = params.get("ref") ?? state?.reference ?? "";
  const line = emailLine(state ?? undefined);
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
            {line ? (
              <p className={`mt-4 flex items-start justify-center gap-2 text-sm ${line.ok ? "text-emerald-700" : "text-amber-700"}`} data-testid="confirmation-email-status">
                {line.ok ? <MailCheck className="h-4 w-4 mt-0.5 shrink-0" /> : <MailWarning className="h-4 w-4 mt-0.5 shrink-0" />} {line.text}
              </p>
            ) : null}
            <p className="mt-4 text-sm text-gray-500">Questions? Email <a href={`mailto:${email}`} className="text-vtr-black underline" data-testid="confirmation-email-link">{email}</a> and include your reference number.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/" className="rounded-md border-2 border-vtr-black px-5 py-2.5 font-heading font-semibold hover:bg-vtr-black hover:text-white transition-colors" data-testid="confirmation-home-link">Back to Home</Link>
              {type !== "contact" && ref ? (
                <Link to={`/status?ref=${encodeURIComponent(ref)}`} className="rounded-md border-2 border-vtr-gold px-5 py-2.5 font-heading font-semibold hover:bg-vtr-gold/10 transition-colors" data-testid="confirmation-status-link">Track this request</Link>
              ) : null}
              <Link to="/services" className="gold-gradient rounded-md px-5 py-2.5 font-heading font-semibold text-vtr-black" data-testid="confirmation-services-link">Explore Services</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
