import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { FileDown, FileWarning, Loader2, ShieldCheck } from "lucide-react";
import Seo from "@/components/Seo";
import { apiGet, errorMessage } from "@/lib/api";
import type { PublicReport } from "@/lib/types";
import { useSiteConfig } from "@/lib/useSiteConfig";

export default function ReportDownload() {
  const { token = "" } = useParams();
  const { email } = useSiteConfig();
  const q = useQuery({ queryKey: ["report", token], queryFn: () => apiGet<PublicReport>(`/reports/${encodeURIComponent(token)}`), retry: false });
  return (
    <>
      <Seo title="Inspection report download | VTR NDT" description="Private report download." noindex />
      <section className="bg-vtr-mist">
        <div className="mx-auto max-w-xl px-4 py-16 sm:py-24">
          <div className="rounded-md bg-white border border-gray-200 border-t-4 border-t-vtr-gold p-8 text-center shadow-sm" data-testid="report-card">
            {q.isPending ? (
              <Loader2 className="mx-auto h-8 w-8 animate-spin text-vtr-gold" />
            ) : q.isError ? (
              <div data-testid="report-error">
                <FileWarning className="mx-auto h-12 w-12 text-amber-600" strokeWidth={1.5} />
                <h1 className="mt-4 font-heading text-2xl font-bold">Link unavailable</h1>
                <p className="mt-2 text-gray-600">{errorMessage(q.error, "This link could not be opened.")}</p>
                <p className="mt-4 text-sm text-gray-500">Need a new link? Email <a href={`mailto:${email}`} className="underline">{email}</a>.</p>
              </div>
            ) : (
              <div>
                <FileDown className="mx-auto h-12 w-12 text-vtr-gold" strokeWidth={1.5} />
                <h1 className="mt-4 font-heading text-2xl font-bold text-vtr-black">Your inspection report</h1>
                <p className="mt-2 text-gray-600">{q.data.company} · <span className="font-mono text-sm">{q.data.reference}</span></p>
                <p className="mt-4 text-sm text-gray-800 break-all" data-testid="report-filename">{q.data.filename} <span className="text-gray-500">({Math.max(1, Math.round(q.data.size / 1024))} KB)</span></p>
                <a href={`/api/reports/${encodeURIComponent(token)}/download`} className="mt-6 inline-flex items-center gap-2 gold-gradient rounded-md px-7 py-3.5 font-heading font-semibold text-vtr-black transition-[transform,filter] hover:-translate-y-0.5 hover:brightness-105" data-testid="report-download-button">
                  <FileDown className="h-5 w-5" /> Download report
                </a>
                <p className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-500">
                  <ShieldCheck className="h-4 w-4 text-vtr-gold" /> Private link · expires {new Date(q.data.expires_at).toLocaleDateString(undefined, { dateStyle: "medium" })}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
