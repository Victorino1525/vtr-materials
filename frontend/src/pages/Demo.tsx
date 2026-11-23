import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Loader2, Building2, MonitorPlay, Info } from "lucide-react";
import Seo from "@/components/Seo";
import PageHero from "@/components/PageHero";
import { Field, Honeypot, ServiceChecklist, inputCls, EMAIL_RE, PHONE_RE } from "@/components/forms/Fields";
import FileDropzone from "@/components/forms/FileDropzone";
import DatePickerField from "@/components/forms/DatePickerField";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiUpload, errorMessage } from "@/lib/api";
import type { DemoCreate, SubmissionReceipt } from "@/lib/types";
import { DEMO_TIME_LABELS, serviceBySlug } from "@/content/services";
import { useSiteConfig } from "@/lib/useSiteConfig";
import { cn } from "@/lib/utils";

type Key = "full_name" | "company" | "email" | "phone" | "services" | "preferred_date" | "preferred_time" | "location";

export default function Demo() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { today } = useSiteConfig();
  const pre = params.get("service");
  const [f, setF] = useState({ full_name: "", company: "", email: "", phone: "", preferred_date: "", preferred_time: "", location: "", comments: "" });
  const [mode, setMode] = useState<"onsite" | "virtual">("onsite");
  const [services, setServices] = useState<string[]>(pre && serviceBySlug(pre) ? [pre] : []);
  const [files, setFiles] = useState<File[]>([]);
  const [hp, setHp] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const set = (k: keyof typeof f) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  const m = useMutation({
    mutationFn: (fd: FormData) => apiUpload<SubmissionReceipt>("/demos", fd),
    onSuccess: (r) => navigate(`/confirmation?type=demo&ref=${encodeURIComponent(r.reference)}`, { state: r }),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er: Partial<Record<Key, string>> = {};
    if (f.full_name.trim().length < 2) er.full_name = "Please enter your full name.";
    if (!f.company.trim()) er.company = "Please enter your company.";
    if (!EMAIL_RE.test(f.email.trim())) er.email = "Please enter a valid business email.";
    if (!PHONE_RE.test(f.phone.trim())) er.phone = "Please enter a valid phone number.";
    if (!services.length) er.services = "Select at least one service or testing method.";
    if (!f.preferred_date) er.preferred_date = "Choose a preferred date.";
    if (!f.preferred_time) er.preferred_time = "Choose a preferred time.";
    if (f.location.trim().length < 2) er.location = mode === "virtual" ? "Enter your city / time zone." : "Enter the demonstration location.";
    setErrors(er);
    if (Object.keys(er).length) return;
    const body: DemoCreate = {
      full_name: f.full_name, company: f.company, email: f.email.trim(), phone: f.phone, services,
      preferred_date: f.preferred_date, preferred_time: f.preferred_time, location: f.location, mode,
      comments: f.comments || null, website: hp || null,
    };
    const fd = new FormData();
    fd.append("data", JSON.stringify(body));
    files.forEach((file) => fd.append("files", file));
    m.mutate(fd);
  };

  const input = (k: "full_name" | "company" | "email" | "phone", label: string, props: Record<string, string> = {}) => (
    <Field id={`demo-${k}`} label={label} required error={errors[k]}>
      <Input id={`demo-${k}`} className={inputCls} value={f[k]} onChange={(e) => set(k)(e.target.value)} aria-invalid={!!errors[k]} data-testid={`demo-${k}-input`} {...props} />
    </Field>
  );

  return (
    <>
      <Seo title="Request a Demo | PMI, LIBS, OES & Ferrite Testing Demonstration | VTR NDT" description="Request an on-site or virtual demonstration or technical consultation on VTR NDT inspection and material analysis capabilities." />
      <PageHero overline="Request a Demo" title="See the capabilities in action" testId="demo-hero">
        Request an on-site or virtual demonstration or technical consultation. Requests are reviewed by VTR and confirmed by email.
      </PageHero>
      <section className="bg-vtr-mist">
        <form onSubmit={submit} noValidate className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8" data-testid="demo-form">
          <Honeypot value={hp} onChange={setHp} />
          <div className="flex gap-3 rounded-md border-l-4 border-vtr-gold bg-white p-4 text-sm text-gray-700" data-testid="demo-pending-notice">
            <Info className="h-5 w-5 text-vtr-gold shrink-0" /> A demo request is not a confirmed appointment until VTR approves it. You'll receive an email when your request is approved or if another time is proposed.
          </div>
          <fieldset className="rounded-md bg-white border border-gray-200 p-6 sm:p-8 space-y-5">
            <legend className="sr-only">Your details</legend>
            <h2 className="font-heading text-xl font-bold text-vtr-black">Your details</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {input("full_name", "Full name", { autoComplete: "name" })}
              {input("company", "Company", { autoComplete: "organization" })}
              {input("email", "Business email", { type: "email", autoComplete: "email" })}
              {input("phone", "Phone number", { type: "tel", autoComplete: "tel" })}
            </div>
          </fieldset>
          <fieldset className="rounded-md bg-white border border-gray-200 p-6 sm:p-8 space-y-6">
            <legend className="sr-only">Demonstration</legend>
            <h2 className="font-heading text-xl font-bold text-vtr-black">Demonstration</h2>
            <ServiceChecklist value={services} onChange={setServices} error={errors.services} idPrefix="demo" />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="demo-date" label="Preferred demonstration date" required error={errors.preferred_date}>
                <DatePickerField id="demo-date" value={f.preferred_date} onChange={set("preferred_date")} minDate={today} invalid={!!errors.preferred_date} />
              </Field>
              <fieldset>
                <legend className="text-sm font-semibold text-vtr-black mb-1.5">Preferred time <span className="text-vtr-gold">*</span></legend>
                <div className="grid grid-cols-1 gap-2" role="radiogroup">
                  {Object.entries(DEMO_TIME_LABELS).map(([k, l]) => (
                    <button type="button" role="radio" aria-checked={f.preferred_time === k} key={k} onClick={() => set("preferred_time")(k)} data-testid={`demo-time-${k}`}
                      className={cn("rounded-md border px-3 py-2.5 text-left text-sm transition-[border-color,background-color] focus-visible:outline-2 focus-visible:outline-vtr-gold", f.preferred_time === k ? "border-vtr-gold bg-vtr-gold/10 font-semibold" : "border-gray-300 bg-white hover:border-vtr-gold/60")}>
                      {l}
                    </button>
                  ))}
                </div>
                {errors.preferred_time ? <p className="mt-1.5 text-sm text-red-600" role="alert" data-testid="demo-time-error">{errors.preferred_time}</p> : null}
              </fieldset>
            </div>
            <p className="text-xs text-gray-500">Dates shown are preferences only — no live availability is displayed. VTR will confirm or propose a time.</p>
            <fieldset>
              <legend className="text-sm font-semibold text-vtr-black mb-2">On-site or virtual <span className="text-vtr-gold">*</span></legend>
              <div className="grid gap-3 sm:grid-cols-2" role="radiogroup">
                {([["onsite", "On-site at your facility", Building2], ["virtual", "Virtual session", MonitorPlay]] as const).map(([k, l, Icon]) => (
                  <button type="button" role="radio" aria-checked={mode === k} key={k} onClick={() => setMode(k)} data-testid={`demo-mode-${k}`}
                    className={cn("flex items-center gap-3 rounded-md border px-4 py-4 text-left transition-[border-color,background-color] focus-visible:outline-2 focus-visible:outline-vtr-gold", mode === k ? "border-vtr-gold bg-vtr-gold/10" : "border-gray-300 bg-white hover:border-vtr-gold/60")}>
                    <Icon className="h-6 w-6 text-vtr-gold" strokeWidth={1.5} /> <span className="font-heading font-semibold text-vtr-black">{l}</span>
                  </button>
                ))}
              </div>
            </fieldset>
            <Field id="demo-location" label={mode === "virtual" ? "Your location / time zone" : "Demonstration location"} required error={errors.location}>
              <Input id="demo-location" className={inputCls} placeholder={mode === "virtual" ? "e.g. Houston, TX (Central Time)" : "e.g. Port Arthur, TX — fabrication shop"} value={f.location} onChange={(e) => set("location")(e.target.value)} aria-invalid={!!errors.location} data-testid="demo-location-input" />
            </Field>
            <Field id="demo-comments" label="Additional comments">
              <Textarea id="demo-comments" rows={4} className="bg-white border-gray-300" value={f.comments} onChange={(e) => set("comments")(e.target.value)} data-testid="demo-comments-input" />
            </Field>
            <div>
              <p className="text-sm font-semibold text-vtr-black mb-2">Attachment <span className="font-normal text-gray-400">(optional)</span></p>
              <FileDropzone files={files} onChange={setFiles} testId="demo-files" />
            </div>
          </fieldset>
          {m.isError ? <p className="rounded-md bg-red-50 border border-red-200 p-4 text-sm text-red-700" role="alert" data-testid="demo-submit-error">{errorMessage(m.error)}</p> : null}
          {Object.keys(errors).length ? <p className="text-sm text-red-600" role="alert" data-testid="demo-validation-summary">Please correct the highlighted fields above.</p> : null}
          <button type="submit" disabled={m.isPending} className="inline-flex items-center justify-center gap-2 gold-gradient slant-btn px-10 py-4 font-heading text-lg font-semibold text-vtr-black disabled:opacity-60 transition-[transform,filter] hover:-translate-y-0.5 hover:brightness-105" data-testid="demo-submit-button">
            {m.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : null} {m.isPending ? "Submitting…" : "Submit Demo Request"}
          </button>
        </form>
      </section>
    </>
  );
}
