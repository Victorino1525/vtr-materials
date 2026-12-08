import { asset } from "@/lib/asset";
export interface Industry {
  slug: string;
  name: string;
  image: string;
  alt: string;
  summary: string;
  services: string[]; // service slugs most relevant
}

export const INDUSTRIES: Industry[] = [
  {
    slug: "oil-gas",
    name: "Oil & Gas",
    image: asset("/img/ind-oilgas.webp"),
    alt: "Oil and gas processing towers lit at night",
    summary: "Material verification and surface inspection support for production, pipeline and processing equipment, where the wrong alloy or an undetected surface flaw carries real risk.",
    services: ["pmi-xrf", "libs", "pt", "traceability"],
  },
  {
    slug: "petrochemical",
    name: "Petrochemical",
    image: asset("/img/ind-petrochem.webp"),
    alt: "Petrochemical plant with red and white process piping",
    summary: "Alloy and chemistry verification for process piping and equipment exposed to corrosive or high-temperature service, backed by organized documentation.",
    services: ["pmi-xrf", "oes", "ferrite", "hardness"],
  },
  {
    slug: "refineries",
    name: "Refineries",
    image: asset("/img/ind-refinery.webp"),
    alt: "Refinery distillation columns and piping",
    summary: "PMI, hardness and traceability support for refinery piping, repairs and replacements so installed materials match specifications.",
    services: ["pmi-xrf", "oes", "hardness", "traceability"],
  },
  {
    slug: "fabrication",
    name: "Industrial Fabrication",
    image: asset("/img/ind-fabrication.webp"),
    alt: "Welder fabricating a steel component with sparks",
    summary: "Shop-floor testing for incoming material, production welds and finished spools — helping fabrication shops deliver complete, verified turnover packages.",
    services: ["pmi-xrf", "ferrite", "pt", "traceability"],
  },
  {
    slug: "piping-mechanical",
    name: "Piping & Mechanical Contractors",
    image: asset("/img/ind-piping.webp"),
    alt: "Welder working on a steel piping system",
    summary: "Field and shop verification of piping, fittings, flanges and welds to support contractor quality programs and client acceptance.",
    services: ["pmi-xrf", "libs", "hardness", "ferrite"],
  },
  {
    slug: "industrial-construction",
    name: "Industrial Construction",
    image: asset("/img/ind-construction.webp"),
    alt: "Construction cranes silhouetted at sunset on an industrial site",
    summary: "Material verification and inspection documentation for new-build industrial projects, from receiving through installation.",
    services: ["pmi-xrf", "pt", "traceability"],
  },
  {
    slug: "manufacturing",
    name: "Manufacturing",
    image: asset("/img/ind-manufacturing.webp"),
    alt: "Metal grinding with sparks in a manufacturing shop",
    summary: "Alloy confirmation, hardness checks and surface examination for manufactured metal components and assemblies.",
    services: ["pmi-xrf", "oes", "hardness", "pt"],
  },
  {
    slug: "maintenance-turnarounds",
    name: "Maintenance & Turnarounds",
    image: asset("/img/ind-turnaround.webp"),
    alt: "Worker welding steel pipe during maintenance",
    summary: "Responsive PMI, hardness and penetrant testing during maintenance and turnaround windows, with records that keep replacements traceable.",
    services: ["pmi-xrf", "hardness", "pt", "traceability"],
  },
];
