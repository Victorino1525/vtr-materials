// Business contact details & navigation. Edit here to update the website (no other code changes needed).
// Phone/email can also be overridden at runtime via backend/.env (BUSINESS_PHONE, PUBLIC_EMAIL).

export const SITE = {
  legalName: "Victor Technical Resources LLC",
  brand: "VTR NDT",
  email: "Victor@VTRNDT.com",
  website: "www.VTRNDT.com",
  websiteUrl: "https://www.vtrndt.com",
  /** Business phone — set to e.g. "(409) 555-0100" once available. null shows a placeholder. */
  phone: "(409) 651-5084" as string | null,
  region: "Southeast Texas",
  serviceArea: "Beaumont, Port Arthur, Orange and surrounding industrial areas, with availability for projects outside the region.",
  yearsExperience: "13+",
};

export const NAV = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/about", label: "About" },
  { to: "/industries", label: "Industries" },
  { to: "/contact", label: "Contact" },
] as const;

export const APPROVED_DESCRIPTION =
  "Delivering specialized nondestructive testing (NDT) and advanced material analysis services to the industrial fabrication, piping, petrochemical, and oil & gas industries, with an uncompromising commitment to technical precision, quality, and compliance with applicable industry standards.";

export const COMPANY_INTRO =
  "Victor Technical Resources LLC (VTR NDT) provides specialized nondestructive testing, material analysis, and industrial inspection services to fabrication shops, piping contractors, petrochemical facilities, and the oil & gas industry. Backed by more than 13 years of industry experience, VTR focuses on delivering accurate inspection results, dependable documentation, and responsive service to support project quality and material integrity.";
