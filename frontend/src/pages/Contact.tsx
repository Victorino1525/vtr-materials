import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Phone, Globe, MapPin, Loader2 } from "lucide-react";
import Seo from "@/components/Seo";
import PageHero from "@/components/PageHero";
import { QuoteButton, OutlineButton } from "@/components/CtaButtons";
import { Field, Honeypot, inputCls, EMAIL_RE, PHONE_RE } from "@/components/forms/Fields";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage } from "@/lib/api";
import { sendForm } from "@/lib/forms";
import type { ContactCreate } from "@/lib/types";
import { SITE } from "@/content/site";
import { useSiteConfig, telHref } from "@/lib/useSiteConfig";

type Errors = Partial<Record<"name" | "email" | "phone" | "subject" | "message", string>>;

export default function Contact() {
  const navigate = useNavigate();
  const { email, phone, website } = useSiteConfig();
  const [f, setF] = useState({ name: "", company: "", email: "", phone: "", subject: "", message: "" });
  const [hp, setHp] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const set = (k: keyof typeof f) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  const m = useMutation({
    mutationFn: (body: ContactCreate) => sendForm("contact", body),
    onSuccess: (r) => navigate(`/confirmation?type=contact&ref=${encodeURIComponent(r.reference)}`, { state: r }),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er: Errors = {};
    if (f.name.trim().length < 2) er.name = "Please enter your name.";
    if (!EMAIL_RE.test(f.email.trim())) er.email = "Please enter a valid email address.";
    if (f.phone.trim() && !PHONE_RE.test(f.phone.trim())) er.phone = "Please enter a valid phone number.";
    if (f.subject.trim().length < 2) er.subject = "Please add a subject.";
    if (f.message.trim().length < 10) er.message = "Please include a message (at least 10 characters).";
    setErrors(er);
    if (Object.keys(er).length) return;
    m.mutate({ name: f.name, company: f.company || null, email: f.email.trim(), phone: f.phone || null, subject: f.subject, message: f.message, website: hp || null });
  };

  return (
    <>
      <Seo title="Contact VTR NDT | NDT Inspection Services Southeast Texas" description="Contact Victor Technical Resources LLC (VTR NDT) for NDT inspection, PMI testing and material analysis in Beaumont, Port Arthur, Orange and Southeast Texas." />
      <PageHero overline="Contact Us" title="Let's talk about your project" testId="contact-hero">
        Questions about testing methods, scheduling or documentation? Send a message and VTR will respond promptly.
      </PageHero>
      <section className="bg-vtr-mist">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <aside className="space-y-6" data-testid="contact-details">
            <div className="rounded-md bg-vtr-black p-8 text-white border-t-4 border-vtr-gold">
              <h2 className="font-heading text-xl font-bold">{SITE.legalName}</h2>
              <ul className="mt-6 space-y-4 text-gray-300">
                <li className="flex gap-3"><MapPin className="h-5 w-5 text-vtr-bright shrink-0" /> {SITE.region}</li>
                <li><a href={`mailto:${email}`} className="flex gap-3 hover:text-vtr-bright transition-colors" data-testid="contact-email-link"><Mail className="h-5 w-5 text-vtr-bright shrink-0" /> {email}</a></li>
                <li>
                  {phone ? (
                    <a href={telHref(phone)} className="flex gap-3 hover:text-vtr-bright transition-colors" data-testid="contact-phone-link"><Phone className="h-5 w-5 text-vtr-bright shrink-0" /> {phone}</a>
                  ) : (
                    <span className="flex gap-3 text-gray-500" data-testid="contact-phone-placeholder"><Phone className="h-5 w-5 text-vtr-bright shrink-0" /> Business phone coming soon</span>
                  )}
                </li>
                <li className="flex gap-3"><Globe className="h-5 w-5 text-vtr-bright shrink-0" /> {website}</li>
              </ul>
              <p className="mt-6 text-sm text-gray-400">Serving {SITE.serviceArea}</p>
            </div>
            <div className="rounded-md bg-white border border-gray-200 p-6">
              <h2 className="font-heading font-semibold text-vtr-black">Ready to request work?</h2>
              <div className="mt-4 flex flex-wrap gap-3">
                <QuoteButton testId="contact-quote-button" className="px-5 py-3 text-sm" />
                <OutlineButton to="/demo" label="Request a Demo" testId="contact-demo-button" dark={false} className="px-5 py-3 text-sm" />
              </div>
            </div>
          </aside>

          <form onSubmit={submit} noValidate className="relative rounded-md bg-white border border-gray-200 p-6 sm:p-8 space-y-5 shadow-sm" data-testid="contact-form">
            <h2 className="font-heading text-2xl font-bold text-vtr-black">Send a message</h2>
            <Honeypot value={hp} onChange={setHp} />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="contact-name" label="Name" required error={errors.name}>
                <Input id="contact-name" autoComplete="name" className={inputCls} value={f.name} onChange={(e) => set("name")(e.target.value)} aria-invalid={!!errors.name} data-testid="contact-name-input" />
              </Field>
              <Field id="contact-company" label="Company">
                <Input id="contact-company" autoComplete="organization" className={inputCls} value={f.company} onChange={(e) => set("company")(e.target.value)} data-testid="contact-company-input" />
              </Field>
              <Field id="contact-email" label="Email" required error={errors.email}>
                <Input id="contact-email" type="email" autoComplete="email" className={inputCls} value={f.email} onChange={(e) => set("email")(e.target.value)} aria-invalid={!!errors.email} data-testid="contact-email-input" />
              </Field>
              <Field id="contact-phone" label="Phone" error={errors.phone}>
                <Input id="contact-phone" type="tel" autoComplete="tel" className={inputCls} value={f.phone} onChange={(e) => set("phone")(e.target.value)} aria-invalid={!!errors.phone} data-testid="contact-phone-input" />
              </Field>
            </div>
            <Field id="contact-subject" label="Subject" required error={errors.subject}>
              <Input id="contact-subject" className={inputCls} value={f.subject} onChange={(e) => set("subject")(e.target.value)} aria-invalid={!!errors.subject} data-testid="contact-subject-input" />
            </Field>
            <Field id="contact-message" label="Message" required error={errors.message}>
              <Textarea id="contact-message" rows={6} className="bg-white border-gray-300" value={f.message} onChange={(e) => set("message")(e.target.value)} aria-invalid={!!errors.message} data-testid="contact-message-input" />
            </Field>
            {m.isError ? <p className="rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-700" role="alert" data-testid="contact-submit-error">{errorMessage(m.error)}</p> : null}
            <button type="submit" disabled={m.isPending} className="inline-flex items-center gap-2 gold-gradient rounded-md px-7 py-3.5 font-heading font-semibold text-vtr-black disabled:opacity-60 transition-[transform,filter] hover:-translate-y-0.5 hover:brightness-105" data-testid="contact-submit-button">
              {m.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null} {m.isPending ? "Sending…" : "Send Message"}
            </button>
            <p className="text-xs text-gray-500">By submitting, you agree to our <Link to="/privacy" className="underline">privacy policy</Link>.</p>
          </form>
        </div>
      </section>
    </>
  );
}
