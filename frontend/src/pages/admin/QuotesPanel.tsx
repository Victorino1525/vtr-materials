import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { errorMessage } from "@/lib/api";
import type { Quote, QuoteStatus } from "@/lib/types";
import { useAdminApi } from "@/lib/useAdminApi";
import { SERVICES, serviceLabel, serviceShort, URGENCY_LABELS } from "@/content/services";
import { AttachmentList, DetailRow, EmailStatus, EmptyState, ErrorState, LoadingRows, NotesBox, QUOTE_STATUSES, StatusBadge, cap, fmtDate, fmtDateTime } from "@/pages/admin/shared";

const SERVICE_OPTS: Record<string, string> = { all: "All services", ...Object.fromEntries(SERVICES.map((s) => [s.slug, s.short])) };
const STATUS_OPTS: Record<string, string> = { all: "All statuses", ...Object.fromEntries(QUOTE_STATUSES.map((s) => [s, cap(s)])) };

export default function QuotesPanel() {
  const api = useAdminApi();
  const qc = useQueryClient();
  const [service, setService] = useState("all");
  const [status, setStatus] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const params = new URLSearchParams();
  if (service !== "all") params.set("service", service);
  if (status !== "all") params.set("status", status);
  if (from) params.set("date_from", from);
  if (to) params.set("date_to", to);
  if (search.trim()) params.set("q", search.trim());
  const qs = params.toString();

  const list = useQuery({ queryKey: ["admin", "quotes", qs], queryFn: () => api.get<Quote[]>(`/admin/quotes${qs ? `?${qs}` : ""}`) });
  const current = list.data?.find((q) => q.id === openId) ?? null;

  const invalidate = () => qc.invalidateQueries({ queryKey: ["admin"] });
  const statusM = useMutation({
    mutationFn: ({ id, status }: { id: string; status: QuoteStatus }) => api.patch<Quote>(`/admin/quotes/${id}`, { status }),
    onSuccess: () => (invalidate(), toast.success("Status updated")),
    onError: (e) => toast.error(errorMessage(e)),
  });
  const noteM = useMutation({
    mutationFn: ({ id, text }: { id: string; text: string }) => api.post<Quote>(`/admin/quotes/${id}/notes`, { text }),
    onSuccess: () => (invalidate(), toast.success("Note added")),
    onError: (e) => toast.error(errorMessage(e)),
  });
  const delM = useMutation({
    mutationFn: (id: string) => api.del(`/admin/quotes/${id}`),
    onSuccess: () => (setOpenId(null), invalidate(), toast.success("Request deleted")),
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <div className="space-y-5" data-testid="admin-quotes">
      <div className="grid gap-3 rounded-md bg-white border border-gray-200 p-4 md:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_auto_auto]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input className="h-10 pl-9" placeholder="Search name, company, email, reference" value={search} onChange={(e) => setSearch(e.target.value)} data-testid="quotes-search-input" />
        </div>
        <Select value={service} onValueChange={setService}>
          <SelectTrigger className="h-10 w-full" data-testid="quotes-service-filter"><SelectValue>{(v) => SERVICE_OPTS[v as string]}</SelectValue></SelectTrigger>
          <SelectContent>{Object.entries(SERVICE_OPTS).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="h-10 w-full" data-testid="quotes-status-filter"><SelectValue>{(v) => STATUS_OPTS[v as string]}</SelectValue></SelectTrigger>
          <SelectContent>{Object.entries(STATUS_OPTS).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent>
        </Select>
        <label className="flex items-center gap-2 text-sm text-gray-600">From <Input type="date" className="h-10" value={from} onChange={(e) => setFrom(e.target.value)} data-testid="quotes-date-from" /></label>
        <label className="flex items-center gap-2 text-sm text-gray-600">To <Input type="date" className="h-10" value={to} onChange={(e) => setTo(e.target.value)} data-testid="quotes-date-to" /></label>
      </div>

      {list.isPending ? <LoadingRows /> : list.isError ? <ErrorState error={list.error} testId="quotes-error" /> : !list.data.length ? (
        <EmptyState text="No quote requests match these filters." testId="quotes-empty" />
      ) : (
        <div className="rounded-md bg-white border border-gray-200">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead className="hidden md:table-cell">Services</TableHead>
                <TableHead className="hidden lg:table-cell">Submitted</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.data.map((q) => (
                <TableRow key={q.id} className="cursor-pointer hover:bg-amber-50/50" onClick={() => setOpenId(q.id)} data-testid={`quote-row-${q.reference}`}>
                  <TableCell className="font-mono text-xs">{q.reference}</TableCell>
                  <TableCell><span className="font-semibold">{q.company}</span><span className="block text-xs text-gray-500">{q.full_name}</span></TableCell>
                  <TableCell className="hidden md:table-cell text-xs">{q.services.map(serviceShort).join(", ")}</TableCell>
                  <TableCell className="hidden lg:table-cell text-xs text-gray-600">{fmtDateTime(q.created_at)}</TableCell>
                  <TableCell><StatusBadge status={q.status} testId={`quote-status-${q.reference}`} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Sheet open={!!current} onOpenChange={(o) => !o && setOpenId(null)}>
        <SheetContent side="right" className="w-full sm:max-w-xl overflow-y-auto" data-testid="quote-detail-sheet">
          {current ? (
            <>
              <SheetHeader>
                <SheetTitle className="font-heading text-xl">{current.company}</SheetTitle>
                <SheetDescription className="font-mono text-xs" data-testid="quote-detail-reference">{current.reference} · {fmtDateTime(current.created_at)}</SheetDescription>
              </SheetHeader>
              <div className="space-y-6 px-4 pb-8">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-sm font-semibold">Status</span>
                  <Select value={current.status} onValueChange={(v) => statusM.mutate({ id: current.id, status: v as QuoteStatus })}>
                    <SelectTrigger className="h-9 w-44" data-testid="quote-detail-status-select"><SelectValue>{(v) => cap(v as string)}</SelectValue></SelectTrigger>
                    <SelectContent>{QUOTE_STATUSES.map((s) => <SelectItem key={s} value={s} data-testid={`quote-status-option-${s}`}>{cap(s)}</SelectItem>)}</SelectContent>
                  </Select>
                  <StatusBadge status={current.status} testId="quote-detail-status-badge" />
                </div>
                <div className="flex flex-wrap gap-4"><EmailStatus label="Alert to VTR" status={current.notifications.business} /><EmailStatus label="Customer ack" status={current.notifications.customer} /></div>
                <dl>
                  <DetailRow label="Name">{current.full_name}</DetailRow>
                  <DetailRow label="Email"><a className="underline" href={`mailto:${current.email}`}>{current.email}</a></DetailRow>
                  <DetailRow label="Phone"><a className="underline" href={`tel:${current.phone}`}>{current.phone}</a></DetailRow>
                  <DetailRow label="Services">{current.services.map(serviceLabel).join("\n")}</DetailRow>
                  <DetailRow label="Location">{current.project_location}</DetailRow>
                  <DetailRow label="Preferred date">{fmtDate(current.preferred_date)}</DetailRow>
                  <DetailRow label="Est. quantity">{current.estimated_quantity}</DetailRow>
                  <DetailRow label="Urgency">{current.urgency ? URGENCY_LABELS[current.urgency] : null}</DetailRow>
                  <DetailRow label="Specifications">{current.specifications}</DetailRow>
                  <DetailRow label="Description">{current.project_description}</DetailRow>
                </dl>
                <div>
                  <h3 className="font-heading font-semibold mb-2">Attachments</h3>
                  <AttachmentList items={current.attachments} testId="quote-attachments" />
                </div>
                <div>
                  <h3 className="font-heading font-semibold mb-2">Private notes</h3>
                  <NotesBox notes={current.notes} pending={noteM.isPending} onAdd={(text) => noteM.mutateAsync({ id: current.id, text })} testId="quote-notes" />
                </div>
                <div className="pt-4 border-t border-gray-200">
                  <Button variant="destructive" size="sm" disabled={delM.isPending} onClick={() => window.confirm(`Permanently delete ${current.reference} and its attachments?`) && delM.mutate(current.id)} data-testid="quote-delete-button">
                    <Trash2 className="h-4 w-4" /> Delete request
                  </Button>
                </div>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}
