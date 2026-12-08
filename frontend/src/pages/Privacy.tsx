import Seo from "@/components/Seo";
import PageHero from "@/components/PageHero";
import { SITE } from "@/content/site";
import { useSiteConfig } from "@/lib/useSiteConfig";

export default function Privacy() {
  const { email } = useSiteConfig();
  const sections: [string, string][] = [
    ["Information we collect", "When you submit a quote request, demo request or contact message, we collect the details you provide — such as your name, company, email, phone number and project information."],
    ["How we use it", "We use this information only to respond to your inquiry, prepare quotes, schedule demonstrations or services, and communicate with you about your project. We do not sell your information."],
    ["How submissions are delivered", "Form submissions are delivered to VTR by email through Web3Forms, a third-party form service. Documents you email to us are used only for your request."],
    ["Email communications", "We reply by email about your submission. We do not send marketing emails from these forms."],
    ["Security", "The website uses encrypted HTTPS connections. No method of transmission or storage is completely secure, but we take reasonable measures to protect your information."],
    ["Data retention", "We keep submissions for as long as needed to respond to your inquiry, perform related work and maintain reasonable business records. You may ask us to delete your information at any time."],
    ["Your choices", `To request access to, correction of, or deletion of your information, email ${SITE.email}.`],
  ];
  return (
    <>
      <Seo title="Privacy Policy | VTR NDT" description="How Victor Technical Resources LLC (VTR NDT) collects, uses, stores and protects information submitted through this website." />
      <PageHero overline="Legal" title="Privacy Policy" testId="privacy-hero" />
      <section className="bg-white">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-14 space-y-8" data-testid="privacy-content">
          <p className="text-gray-600">This policy explains how {SITE.legalName} ("VTR", "we") handles information submitted through {SITE.website}.</p>
          {sections.map(([h, t]) => (
            <div key={h}>
              <h2 className="font-heading text-xl font-bold text-vtr-black">{h}</h2>
              <p className="mt-2 text-gray-700 leading-relaxed">{t}</p>
            </div>
          ))}
          <p className="text-gray-700">Contact: <a href={`mailto:${email}`} className="underline" data-testid="privacy-email-link">{email}</a></p>
        </div>
      </section>
    </>
  );
}
