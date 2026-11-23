import { Atom, Sparkle, AudioWaveform, Diamond, Magnet, Droplet, Layers, type LucideIcon } from "lucide-react";

// Service catalog. Slugs must match backend/lib/catalog.py. Add a service here (and in catalog.py) to publish it.
export interface Service {
  slug: string;
  name: string;
  short: string; // label used in icon rows
  icon: LucideIcon;
  image: string;
  alt: string;
  summary: string;
  description: string[];
  applications: string[];
  capabilities: string[];
  note?: string;
  seoTitle: string;
  seoDescription: string;
}

export const SERVICES: Service[] = [
  {
    slug: "pmi-xrf",
    name: "Positive Material Identification (PMI/XRF)",
    short: "PMI / XRF",
    icon: Atom,
    image: "/img/pmi.webp",
    alt: "Technician using a handheld XRF analyzer on a stainless steel pipe weld",
    summary: "Fast, nondestructive alloy identification and elemental composition analysis using handheld X-ray fluorescence.",
    description: [
      "Positive Material Identification confirms that the materials installed or fabricated are the materials specified. Using portable X-ray fluorescence (XRF), VTR analyzes the elemental composition of metallic components directly in the shop or in the field, without cutting or damaging the part.",
      "Results are compared against the specified grade and documented so your project has a clear, traceable record of what was verified, where, and when.",
    ],
    applications: [
      "Incoming material receiving inspection",
      "Fabricated piping spools, fittings and flanges",
      "Pressure-retaining components and valves",
      "Repair, replacement and turnaround verification",
      "Mixed-stock and warehouse material sorting",
    ],
    capabilities: [
      "Alloy grade identification",
      "Elemental composition analysis",
      "Stainless steel verification",
      "Carbon and low-alloy steel verification where instrument capabilities permit",
      "Nickel alloy verification",
      "Material specification verification",
      "Base metal and weld material inspection",
      "Material traceability documentation",
    ],
    note: "XRF does not measure carbon. When carbon content is required, LIBS or OES testing can be recommended.",
    seoTitle: "PMI Testing Southeast Texas | Positive Material Identification Beaumont TX",
    seoDescription: "Handheld XRF positive material identification (PMI) in Beaumont, Port Arthur and Orange, TX. Alloy grade identification, stainless and nickel alloy verification, and traceable reports.",
  },
  {
    slug: "libs",
    name: "LIBS Testing (Laser-Induced Breakdown Spectroscopy)",
    short: "LIBS",
    icon: Sparkle,
    image: "/img/libs.webp",
    alt: "Portable LIBS laser analyzer testing a metal flange surface",
    summary: "Portable laser-based elemental analysis for alloy identification and grade verification in the field.",
    description: [
      "Laser-Induced Breakdown Spectroscopy (LIBS) uses a focused laser pulse to create a micro-plasma on the metal surface. The emitted light is analyzed to determine elemental composition, giving rapid, portable results with minimal surface marking.",
      "LIBS is well suited to field material inspection where portability and speed matter, including applications where carbon analysis is needed and supported by the instrument.",
    ],
    applications: [
      "Field material verification on installed piping",
      "Weld and base metal testing",
      "Low-alloy and carbon steel components",
      "Locations where portability is critical",
    ],
    capabilities: [
      "Portable elemental analysis",
      "Alloy identification",
      "Carbon analysis when supported by the instrument",
      "Material grade verification",
      "Field material inspection",
      "Weld and base metal testing",
    ],
    seoTitle: "LIBS Testing Services | Portable Alloy & Carbon Analysis Texas",
    seoDescription: "Portable LIBS (laser-induced breakdown spectroscopy) testing for alloy identification, grade verification and carbon analysis where supported, across Southeast Texas.",
  },
  {
    slug: "oes",
    name: "Optical Emission Spectroscopy (OES)",
    short: "OES",
    icon: AudioWaveform,
    image: "/img/oes.webp",
    alt: "Mobile optical emission spectrometer analyzing a carbon steel pipe spool",
    summary: "Detailed chemical composition analysis, including carbon determination, for alloy and specification verification.",
    description: [
      "Optical Emission Spectroscopy (OES) excites a small area of the metal surface with an electrical spark or arc and measures the resulting light emission to deliver detailed chemical composition, including carbon.",
      "OES is a strong choice when a project needs more complete chemistry for carbon and low-alloy steels or stainless steels and a comparison against the material specification.",
    ],
    applications: [
      "Carbon and low-alloy steel verification",
      "Stainless steel grade confirmation",
      "Material specification comparison for procurement and QA",
      "Industrial field testing on accessible components",
    ],
    capabilities: [
      "Detailed chemical composition analysis",
      "Carbon determination",
      "Alloy grade verification",
      "Carbon and low-alloy steel analysis",
      "Stainless steel analysis",
      "Material specification comparison",
      "Industrial field testing",
    ],
    seoTitle: "OES Material Analysis | Optical Emission Spectroscopy Southeast Texas",
    seoDescription: "Field OES material analysis with carbon determination and detailed chemistry for carbon, low-alloy and stainless steels. Serving Beaumont, Port Arthur and Orange, TX.",
  },
  {
    slug: "hardness",
    name: "Hardness Testing",
    short: "Hardness Testing",
    icon: Diamond,
    image: "/img/hardness.webp",
    alt: "Portable hardness tester probe on a ground steel pipe weld",
    summary: "Portable hardness measurements on welds, base metal and heat-affected zones, verified against your specifications.",
    description: [
      "Portable hardness testing helps confirm that welds, base metal and heat-affected zones meet project or code requirements, including after welding or heat treatment.",
      "VTR applies the portable method appropriate to the component and reports values on the scale requested, using recognized conversions where technically appropriate.",
    ],
    applications: [
      "Weld procedure and production weld checks",
      "Post-weld heat treatment verification",
      "Base metal acceptance against purchase specifications",
      "Components where laboratory testing is not practical",
    ],
    capabilities: [
      "Portable hardness testing",
      "Weld hardness measurements",
      "Base metal hardness measurements",
      "Heat-affected zone testing where applicable",
      "Hardness verification against applicable specifications",
      "Brinell, Rockwell, and Vickers hardness reporting or conversions where technically appropriate",
      "UCI and Leeb methods where applicable",
    ],
    note: "Portable instruments measure using their own principle (e.g., UCI or Leeb). Brinell, Rockwell and Vickers values may be reported as conversions where technically appropriate — not every scale is directly measured by every instrument.",
    seoTitle: "Portable Hardness Testing | Weld & HAZ Hardness Southeast Texas",
    seoDescription: "Portable hardness testing (UCI and Leeb where applicable) for welds, base metal and heat-affected zones with Brinell, Rockwell and Vickers reporting or conversions.",
  },
  {
    slug: "ferrite",
    name: "Ferrite Testing",
    short: "Ferrite Testing",
    icon: Magnet,
    image: "/img/ferrite.webp",
    alt: "Handheld ferrite measurement probe on a stainless steel weld bead",
    summary: "Ferrite content measurement on stainless steel welds and base material using the Fischer FERITSCOPE FMP30.",
    description: [
      "Ferrite content in austenitic and duplex stainless steel welds influences cracking resistance, corrosion performance and mechanical properties. Ferrite testing verifies that welds fall within the project's acceptance range.",
      "VTR performs ferrite measurements with a Fischer FERITSCOPE FMP30 and reports results in Ferrite Number (FN), or percentage where supported, against your specified acceptance criteria.",
    ],
    applications: [
      "Austenitic stainless steel weld inspection",
      "Duplex stainless steel welds and base material",
      "Weld procedure qualification support",
      "Client-specified ferrite acceptance checks",
    ],
    capabilities: [
      "Ferrite content measurement",
      "Stainless steel weld inspection",
      "Base material ferrite measurement",
      "Ferrite Number (FN) reporting",
      "Ferrite percentage reporting where supported",
      "Fischer FERITSCOPE FMP30 testing",
      "Client-specific ferrite acceptance requirements",
    ],
    seoTitle: "Ferrite Testing Texas | FERITSCOPE FMP30 Ferrite Number (FN) Testing",
    seoDescription: "Ferrite testing for stainless and duplex welds using the Fischer FERITSCOPE FMP30, with Ferrite Number (FN) reporting. Serving Southeast Texas and beyond.",
  },
  {
    slug: "pt",
    name: "Liquid Penetrant Testing (PT)",
    short: "PT",
    icon: Droplet,
    image: "/img/pt.webp",
    alt: "Liquid penetrant test showing a red indication on white developer over a pipe weld",
    summary: "Detection of surface-breaking discontinuities on welds and nonporous materials.",
    description: [
      "Liquid Penetrant Testing (PT) reveals surface-breaking discontinuities such as cracks, porosity and laps on nonporous materials. A penetrant is applied, excess is removed, and a developer draws penetrant from discontinuities to form visible indications.",
      "Examinations are performed in accordance with applicable procedures and project specifications, and results are documented for your quality records.",
    ],
    applications: [
      "Weld surface examination",
      "Machined surfaces and flange faces",
      "Castings and forgings with accessible surfaces",
      "Repair and maintenance inspections",
    ],
    capabilities: [
      "Surface-breaking discontinuity detection",
      "Weld surface examination",
      "Applicable nonporous material inspection",
      "Liquid penetrant inspection documentation",
      "Examination in accordance with applicable procedures and project specifications",
    ],
    seoTitle: "Liquid Penetrant Testing | PT Weld Inspection Southeast Texas",
    seoDescription: "Liquid penetrant testing (PT) for surface-breaking discontinuities on welds and nonporous materials, performed to applicable procedures in Beaumont, Port Arthur and Orange, TX.",
  },
  {
    slug: "traceability",
    name: "Material Verification & Traceability",
    short: "Material Verification",
    icon: Layers,
    image: "/img/traceability.webp",
    alt: "Pipe spools and flanges marked with heat numbers in a fabrication yard",
    summary: "Heat number verification, component identification and organized documentation that connects every result to the right part.",
    description: [
      "Testing results are only as useful as the records behind them. VTR helps connect material identity, heat numbers and test results to the specific components, welds and spools on your project.",
      "The result is clear, organized quality documentation that supports turnover packages, audits and future maintenance.",
    ],
    applications: [
      "Fabrication shop turnover packages",
      "Piping spool and weld mapping",
      "Turnaround and maintenance records",
      "Supplier and receiving verification",
    ],
    capabilities: [
      "Material identification",
      "Heat number verification",
      "Component identification",
      "Weld and piping spool identification",
      "Material traceability documentation",
      "Inspection reports",
      "Component mapping",
      "Quality control documentation",
    ],
    seoTitle: "Industrial Material Verification & Traceability | VTR NDT",
    seoDescription: "Industrial material verification, heat number verification, component and spool mapping, and traceability documentation for fabrication and piping projects.",
  },
];

export const serviceBySlug = (slug: string | undefined) => SERVICES.find((s) => s.slug === slug);
export const serviceLabel = (slug: string) => serviceBySlug(slug)?.name ?? slug;
export const serviceShort = (slug: string) => serviceBySlug(slug)?.short ?? slug;

export const URGENCY_LABELS: Record<string, string> = {
  standard: "Standard scheduling",
  soon: "Within 1 week",
  urgent: "Within 48 hours",
};

export const DEMO_TIME_LABELS: Record<string, string> = {
  morning: "Morning (8 AM – 11 AM)",
  midday: "Midday (11 AM – 2 PM)",
  afternoon: "Afternoon (2 PM – 5 PM)",
};

export const DEMO_MODE_LABELS: Record<string, string> = { onsite: "On-site", virtual: "Virtual" };
