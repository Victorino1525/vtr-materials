import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { Search, Loader2, FileText, MailCheck, CircleCheck, Circle } from "lucide-react";
import Seo from "@/components/Seo";
import PageHero from "@/components/PageHero";
import { Field, inputCls, EMAIL_RE } from "@/components/forms/Fields";
import { Input } from "@/components/ui/input";
import { apiPost, errorMessage } from "@/lib/api";
import type { ReportLinkResult, StatusLookup, StatusLookupIn } from "@/lib/types";
import { DEMO_MODE_LABELS, DEMO_TIME_LABELS, serviceLabel } from "@/content/services";
import { cn } from "@/lib/utils";

const QUOTE_STEPS = [
  { id: "new", label: "Received", text: "Your request has been received." },
  { id: "reviewing", label: "Reviewing", text: "VTR is reviewing your project details." },
  { id: "quoted", label: "Quoted", text: "A quote has been prepared and sent to you." },
  { id: "approved", label: "Approved", text: "Work is approved and being scheduled or performed." },
  { id: "closed", label: "Closed", text: "This request is complete." },
];

const DEMO_TEXT: Record<string, string> = {
  pending: "Your demo request is pending review. It is not a confirmed appointment yet.",
  approved: "Your demonstration is confirmed.",
  proposed: "VTR has proposed a different time — please check your email and reply to confirm.",
  declined: "VTR was unable to accommodate this request. You're welcome to submit a new one or contact us.",
};

const fmtDay = (ymd: string | null) => (ymd ? new Date(`${ymd}T12:00:00`).toLocaleDateString(undefined, { weekday: "short", month: "long", day: "numeric", year: "numeric" }) : "—");
const fmtIso = (iso: string) => new Date(iso).toLocaleDateString(undefined, { dateStyle: "medium" });

function QuoteTimeline({ status }: { status: string }) {
  const idx = Math.max(0, QUOTE_STEPS.findIndex((s) => s.id === status));
  return (
    <ol className="mt-6 space-y-0" data-testid="status-timeline">
      {QUOTE_STEPS.map((s, i) => {
        const done = i <= idx;
        const current = i === idx;
        return (
          <li key={s.id} className="relative flex gap-4 pb-5 last:pb-0">
            {i < QUOTE_STEPS.length - 1 ? <span className={cn("absolute left-[11px] top-6 h-full w-[2px]", i < idx ? "bg-vtr-gold" : "bg-gray-200")} aria-hidden /> : null}
            {done ? <CircleCheck className="relative h-6 w-6 shrink-0 text-vtr-gold" /> : <Circle className="relative h-6 w-6 shrink-0 text-gray-300" />}
            <div>
              <p className={cn("font-heading font-semibold", current ? "text-vtr-black" : done ? "text-gray-700" : "text-gray-400")}>{s.label}{current ? <span className="ml-2 rounded bg-vtr-gold/15 px-2 py-0.5 text-xs text-vtr-black">Current</span> : null}</p>
              {current ? <p className="text-sm text-gray-600">{s.text}</p> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default function Status() {
  const [params] = useSearchParams();
  const [f, setF] = useState({ reference: params.get("ref") ?? "", email: "" });
  const [errors, setErrors] = useState<{ reference?: string; email?: string }>({});
  const [sentFor, setSentFor] = useState<Record<string, string>>({});

  const lookup = useMutation({ mutationFn: (b: StatusLookupIn) => apiPost<StatusLookup>("/status/lookup", b) });
  const relink = useMutation({
    mutationFn: (report_id: string) => apiPost<ReportLinkResult>("/status/report-link", { reference: f.reference.trim(), email: f.email.trim(), report_id }),
    onSuccess: (r, id) => setSentFor((p) => ({ ...p, [id]: r.email_status })),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er: typeof errors = {};
    if (!/^VTR-[QD]-\d{6}-[A-Z0-9]{5}$/i.test(f.reference.trim())) er.reference = "Enter your reference number, e.g. VTR-Q-261123-AB2CD.";
    if (!EMAIL_RE.test(f.email.trim())) er.email = "Enter the email address used on the request.";
    setErrors(er);
    if (Object.keys(er).length) return;
    setSentFor({});
    lookup.mutate({ reference: f.reference.trim().toUpperCase(), email: f.email.trim() });
  };

  const d = lookup.data;
  return (
    <>
      <Seo title="Check Request Status | VTR NDT" description="Look up the status of your VTR NDT quote or demo request using your reference number and email." />
      <PageHero overline="Request Status" title="Check your request" testId="status-hero">
        Enter the reference number from your confirmation and the email you used. No account needed.
      </PageHero>
      <section className="bg-vtr-mist">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid gap-8 lg:grid-cols-[1fr_1.3fr] lg:items-start">
          <form onSubmit={submit} noValidate className="rounded-md bg-white border border-gray-200 p-6 sm:p-8 space-y-5" data-testid="status-form">
            <Field id="status-reference" label="Reference number" required error={errors.reference}>
              <Input id="status-reference" className={cn(inputCls, "font-mono uppercase")} placeholder="VTR-Q-261123-AB2CD" value={f.reference} onChange={(e) => setF((p) => ({ ...p, reference: e.target.value }))} aria-invalid={!!errors.reference} data-testid="status-reference-input" />
            </Field>
            <Field id="status-email" label="Email address" required error={errors.email}>
              <Input id="status-email" type="email" autoComplete="email" className={inputCls} value={f.email} onChange={(e) => setF((p) => ({ ...p, email: e.target.value }))} aria-invalid={!!errors.email} data-testid="status-email-input" />
            </Field>
            {lookup.isError ? <p className="rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-700" role="alert" data-testid="status-error">{errorMessage(lookup.error)}</p> : null}
            <button type="submit" disabled={lookup.isPending} className="inline-flex w-full items-center justify-center gap-2 gold-gradient rounded-md px-6 py-3.5 font-heading font-semibold text-vtr-black disabled:opacity-60 transition-[transform,filter] hover:-translate-y-0.5 hover:brightness-105" data-testid="status-submit-button">
              {lookup.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} Check status
            </button>
          </form>

          <div className="rounded-md bg-white border border-gray-200 border-t-4 border-t-vtr-gold p-6 sm:p-8 min-h-[260px]" data-testid="status-result">
            {!d ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 py-10">
                <Search className="h-10 w-10 text-gray-300" />
                <p className="mt-3 text-sm">Your request status will appear here.</p>
              </div>
            ) : (
              <div>
                <p className="eyebrow text-xs text-vtr-gold">{d.kind === "quote" ? "Quote request" : "Demo request"}</p>
                <h2 className="mt-2 font-heading text-2xl font-bold text-vtr-black">{d.company}</h2>
                <p className="font-mono text-sm text-gray-500" data-testid="status-result-reference">{d.reference}</p>
                <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
                  <div><dt className="text-gray-500">Submitted</dt><dd className="font-medium">{fmtIso(d.submitted_at)}</dd></div>
                  <div><dt className="text-gray-500">Last updated</dt><dd className="font-medium">{fmtIso(d.updated_at)}</dd></div>
                  <div className="col-span-2"><dt className="text-gray-500">Services</dt><dd className="font-medium">{d.services.map(serviceLabel).join(", ")}</dd></div>
                  {d.kind === "quote" && d.preferred_date ? <div className="col-span-2"><dt className="text-gray-500">Preferred inspection date</dt><dd className="font-medium">{fmtDay(d.preferred_date)}</dd></div> : null}
                </dl>
                {d.kind === "quote" ? (
                  <QuoteTimeline status={d.status} />
                ) : (
                  <div className="mt-6 space-y-3" data-testid="status-demo">
                    <p className="inline-block rounded bg-vtr-black px-3 py-1 font-heading text-sm font-semibold capitalize text-vtr-bright" data-testid="status-demo-badge">{d.status}</p>
                    <p className="text-gray-700">{DEMO_TEXT[d.status]}</p>
                    <dl className="grid grid-cols-2 gap-4 text-sm">
                      <div><dt className="text-gray-500">Requested</dt><dd className="font-medium">{fmtDay(d.preferred_date)} · {DEMO_TIME_LABELS[d.preferred_time ?? ""] ?? ""}</dd></div>
                      <div><dt className="text-gray-500">Format</dt><dd className="font-medium">{DEMO_MODE_LABELS[d.mode ?? ""] ?? d.mode}</dd></div>
                      {d.status === "approved" ? <div className="col-span-2"><dt className="text-gray-500">Confirmed</dt><dd className="font-semibold text-emerald-700">{fmtDay(d.confirmed_date)} · {DEMO_TIME_LABELS[d.confirmed_time ?? ""] ?? ""}</dd></div> : null}
                      {d.status === "proposed" ? <div className="col-span-2"><dt className="text-gray-500">Proposed by VTR</dt><dd className="font-semibold text-sky-800">{fmtDay(d.proposed_date)} · {DEMO_TIME_LABELS[d.proposed_time ?? ""] ?? ""}</dd></div> : null}
                    </dl>
                  </div>
                )}
                {d.reports.length ? (
                  <div className="mt-8 border-t border-gray-200 pt-5" data-testid="status-reports">
                    <h3 className="font-heading font-semibold">Reports</h3>
                    <ul className="mt-3 space-y-2">
                      {d.reports.map((r) => (
                        <li key={r.id} className="rounded border border-gray-200 px-3 py-2.5 text-sm">
                          <div className="flex items-center gap-2"><FileText className="h-4 w-4 text-vtr-gold" /><span className="flex-1 truncate font-medium">{r.filename}</span></div>
                          <p className="mt-1 text-xs text-gray-500">Emailed {fmtIso(r.sent_at)} · {r.link_active ? "link active — check your inbox" : "link expired"}</p>
                          {sentFor[r.id] ? (
                            <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-emerald-700" data-testid={`status-report-sent-${r.id}`}>
                              <MailCheck className="h-3.5 w-3.5" /> {sentFor[r.id] === "sent" ? "A fresh link was emailed to you." : "Request received, but the email could not be sent right now."}
                            </p>
                          ) : (
                            <button type="button" disabled={relink.isPending} onClick={() => relink.mutate(r.id)} className="mt-2 text-xs font-semibold text-vtr-black underline decoration-vtr-gold decoration-2 underline-offset-4 disabled:opacity-50" data-testid={`status-report-relink-${r.id}`}>
                              {relink.isPending && relink.variables === r.id ? "Sending…" : "Email me a fresh link"}
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                    {relink.isError ? <p className="mt-2 text-xs text-red-600" role="alert">{errorMessage(relink.error)}</p> : null}
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
