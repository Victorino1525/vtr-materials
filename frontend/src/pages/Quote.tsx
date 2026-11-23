import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Loader2, ShieldCheck } from "lucide-react";
import Seo from "@/components/Seo";
import PageHero from "@/components/PageHero";
import { Field, Honeypot, ServiceChecklist, inputCls, EMAIL_RE, PHONE_RE } from "@/components/forms/Fields";
import FileDropzone from "@/components/forms/FileDropzone";
import DatePickerField from "@/components/forms/DatePickerField";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiUpload, errorMessage } from "@/lib/api";
import type { QuoteCreate, SubmissionReceipt } from "@/lib/types";
import { serviceBySlug, URGENCY_LABELS } from "@/content/services";
import { useSiteConfig } from "@/lib/useSiteConfig";

type Key = "full_name" | "company" | "email" | "phone" | "services" | "project_location" | "project_description";

export default function Quote() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { today } = useSiteConfig();
  const pre = params.get("service");
  const [f, setF] = useState({
    full_name: "", company: "", email: "", phone: "", project_location: "", project_description: "",
    preferred_date: "", estimated_quantity: "", specifications: "", urgency: "",
  });
  const [services, setServices] = useState<string[]>(pre && serviceBySlug(pre) ? [pre] : []);
  const [files, setFiles] = useState<File[]>([]);
  const [hp, setHp] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const set = (k: keyof typeof f) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  const m = useMutation({
    mutationFn: (fd: FormData) => apiUpload<SubmissionReceipt>("/quotes", fd),
    onSuccess: (r) => navigate(`/confirmation?type=quote&ref=${encodeURIComponent(r.reference)}`, { state: r }),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er: Partial<Record<Key, string>> = {};
    if (f.full_name.trim().length < 2) er.full_name = "Please enter your full name.";
    if (!f.company.trim()) er.company = "Please enter your company name.";
    if (!EMAIL_RE.test(f.email.trim())) er.email = "Please enter a valid email address.";
    if (!PHONE_RE.test(f.phone.trim())) er.phone = "Please enter a valid phone number.";
    if (!services.length) er.services = "Select at least one service.";
    if (f.project_location.trim().length < 2) er.project_location = "Please enter the project location.";
    if (f.project_description.trim().length < 10) er.project_description = "Please describe the project (at least 10 characters).";
    setErrors(er);
    if (Object.keys(er).length) {
      document.querySelector<HTMLElement>("[aria-invalid='true'], [data-first-error]")?.focus();
      return;
    }
    const body: QuoteCreate = {
      full_name: f.full_name, company: f.company, email: f.email.trim(), phone: f.phone, services,
      project_location: f.project_location, project_description: f.project_description,
      preferred_date: f.preferred_date || null, estimated_quantity: f.estimated_quantity || null,
      specifications: f.specifications || null, urgency: (f.urgency || null) as QuoteCreate["urgency"], website: hp || null,
    };
    const fd = new FormData();
    fd.append("data", JSON.stringify(body));
    files.forEach((file) => fd.append("files", file));
    m.mutate(fd);
  };

  const input = (k: Key, label: string, props: Record<string, string> = {}) => (
    <Field id={`quote-${k}`} label={label} required error={errors[k]}>
      <Input id={`quote-${k}`} className={inputCls} value={f[k as keyof typeof f]} onChange={(e) => set(k as keyof typeof f)(e.target.value)} aria-invalid={!!errors[k]} data-testid={`quote-${k}-input`} {...props} />
    </Field>
  );

  return (
    <>
      <Seo title="Request a Quote | NDT & PMI Testing Southeast Texas | VTR NDT" description="Request a quote for PMI/XRF, LIBS, OES, hardness, ferrite, liquid penetrant testing or material verification. Upload drawings and specs — no account needed." />
      <PageHero overline="Request a Quote" title="Tell us about your project" testId="quote-hero">
        No account needed. Submit your request and you'll receive a reference number immediately.
      </PageHero>
      <section className="bg-vtr-mist">
        <form onSubmit={submit} noValidate className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8" data-testid="quote-form">
          <Honeypot value={hp} onChange={setHp} />
          <fieldset className="rounded-md bg-white border border-gray-200 p-6 sm:p-8 space-y-5">
            <legend className="sr-only">Contact information</legend>
            <h2 className="font-heading text-xl font-bold text-vtr-black flex items-center gap-3"><span className="flex h-8 w-8 items-center justify-center rounded bg-vtr-black text-vtr-bright text-sm">1</span> Contact information</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {input("full_name", "Full name", { autoComplete: "name" })}
              {input("company", "Company name", { autoComplete: "organization" })}
              {input("email", "Email address", { type: "email", autoComplete: "email" })}
              {input("phone", "Phone number", { type: "tel", autoComplete: "tel" })}
            </div>
          </fieldset>

          <fieldset className="rounded-md bg-white border border-gray-200 p-6 sm:p-8 space-y-5">
            <legend className="sr-only">Project details</legend>
            <h2 className="font-heading text-xl font-bold text-vtr-black flex items-center gap-3"><span className="flex h-8 w-8 items-center justify-center rounded bg-vtr-black text-vtr-bright text-sm">2</span> Services & project details</h2>
            <ServiceChecklist value={services} onChange={setServices} error={errors.services} idPrefix="quote" />
            {input("project_location", "Project location", { placeholder: "e.g. Beaumont, TX — shop or plant site" })}
            <Field id="quote-project_description" label="Project description" required error={errors.project_description}>
              <Textarea id="quote-project_description" rows={5} className="bg-white border-gray-300" placeholder="Materials, components, scope, access, reporting needs…" value={f.project_description} onChange={(e) => set("project_description")(e.target.value)} aria-invalid={!!errors.project_description} data-testid="quote-project_description-input" />
            </Field>
            <div className="grid gap-5 sm:grid-cols-3">
              <Field id="quote-preferred-date" label="Preferred inspection date">
                <DatePickerField id="quote-preferred-date" value={f.preferred_date} onChange={set("preferred_date")} minDate={today} />
              </Field>
              <Field id="quote-quantity" label="Est. components / welds">
                <Input id="quote-quantity" className={inputCls} placeholder="e.g. 120 welds" value={f.estimated_quantity} onChange={(e) => set("estimated_quantity")(e.target.value)} data-testid="quote-quantity-input" />
              </Field>
              <Field id="quote-urgency" label="Urgency">
                <Select value={f.urgency} onValueChange={set("urgency")}>
                  <SelectTrigger id="quote-urgency" className="h-11 w-full bg-white border-gray-300" data-testid="quote-urgency-select">
                    <SelectValue placeholder="Select urgency">{(v) => (v ? URGENCY_LABELS[v as string] : "Select urgency")}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(URGENCY_LABELS).map(([k, l]) => (
                      <SelectItem key={k} value={k} data-testid={`quote-urgency-${k}`}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <Field id="quote-specs" label="Project specifications" hint="Applicable codes, client specs, acceptance criteria or report requirements.">
              <Textarea id="quote-specs" rows={3} className="bg-white border-gray-300" value={f.specifications} onChange={(e) => set("specifications")(e.target.value)} data-testid="quote-specs-input" />
            </Field>
          </fieldset>

          <fieldset className="rounded-md bg-white border border-gray-200 p-6 sm:p-8 space-y-4">
            <legend className="sr-only">Attachments</legend>
            <h2 className="font-heading text-xl font-bold text-vtr-black flex items-center gap-3"><span className="flex h-8 w-8 items-center justify-center rounded bg-vtr-black text-vtr-bright text-sm">3</span> Attachments <span className="font-normal text-sm text-gray-400">(optional)</span></h2>
            <p className="text-sm text-gray-600">Drawings, material lists, specifications, photos or other relevant documents.</p>
            <FileDropzone files={files} onChange={setFiles} testId="quote-files" />
            <p className="flex items-center gap-2 text-xs text-gray-500"><ShieldCheck className="h-4 w-4 text-vtr-gold" /> Files are stored privately and are only accessible to VTR staff.</p>
          </fieldset>

          {m.isError ? <p className="rounded-md bg-red-50 border border-red-200 p-4 text-sm text-red-700" role="alert" data-testid="quote-submit-error">{errorMessage(m.error)}</p> : null}
          {Object.keys(errors).length ? <p className="text-sm text-red-600" role="alert" data-testid="quote-validation-summary">Please correct the highlighted fields above.</p> : null}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <button type="submit" disabled={m.isPending} className="inline-flex items-center justify-center gap-2 gold-gradient slant-btn px-10 py-4 font-heading text-lg font-semibold text-vtr-black disabled:opacity-60 transition-[transform,filter] hover:-translate-y-0.5 hover:brightness-105" data-testid="quote-submit-button">
              {m.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : null} {m.isPending ? "Submitting…" : "Submit Quote Request"}
            </button>
            <p className="text-xs text-gray-500">By submitting, you agree to our <a href="/privacy" className="underline">privacy policy</a>.</p>
          </div>
        </form>
      </section>
    </>
  );
}
