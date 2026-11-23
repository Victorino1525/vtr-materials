import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, X, CalendarClock, CalendarPlus, FileSpreadsheet, Search, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { errorMessage } from "@/lib/api";
import type { Demo, DemoAction } from "@/lib/types";
import { useAdminApi } from "@/lib/useAdminApi";
import { DEMO_MODE_LABELS, DEMO_TIME_LABELS, serviceLabel, serviceShort } from "@/content/services";
import { AttachmentList, DEMO_STATUSES, DetailRow, EmailStatus, EmptyState, ErrorState, LoadingRows, NotesBox, StatusBadge, cap, fmtDate, fmtDateTime } from "@/pages/admin/shared";

const STATUS_OPTS: Record<string, string> = { all: "All statuses", ...Object.fromEntries(DEMO_STATUSES.map((s) => [s, cap(s)])) };

export default function DemosPanel() {
  const api = useAdminApi();
  const qc = useQueryClient();
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [pDate, setPDate] = useState("");
  const [pTime, setPTime] = useState("");

  const params = new URLSearchParams();
  if (status !== "all") params.set("status", status);
  if (search.trim()) params.set("q", search.trim());
  const qs = params.toString();
  const list = useQuery({ queryKey: ["admin", "demos", qs], queryFn: () => api.get<Demo[]>(`/admin/demos${qs ? `?${qs}` : ""}`) });
  const current = list.data?.find((d) => d.id === openId) ?? null;
  const invalidate = () => qc.invalidateQueries({ queryKey: ["admin"] });
  const [exporting, setExporting] = useState(false);
  const exportCsv = async () => {
    setExporting(true);
    try {
      await api.downloadPath(`/admin/demos/export.csv${qs ? `?${qs}` : ""}`, `vtr-demo-requests-${new Date().toISOString().slice(0, 10)}.csv`);
    } catch (e) {
      toast.error(errorMessage(e, "Export failed"));
    } finally {
      setExporting(false);
    }
  };
  const downloadInvite = async (d: Demo) => {
    try {
      await api.downloadPath(`/admin/demos/${d.id}/invite.ics`, `${d.reference}.ics`);
    } catch (e) {
      toast.error(errorMessage(e, "Could not download invite"));
    }
  };

  const actionM = useMutation({
    mutationFn: ({ id, body }: { id: string; body: DemoAction }) => api.post<Demo>(`/admin/demos/${id}/action`, body),
    onSuccess: (d) => {
      invalidate();
      setMsg("");
      setPDate("");
      setPTime("");
      const e = d.last_update_email;
      toast.success(`Demo ${d.status}. ${e === "sent" ? "Customer emailed." : e === "not_configured" ? "Email not configured — customer was not emailed." : "Customer email could not be sent."}`);
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const noteM = useMutation({
    mutationFn: ({ id, text }: { id: string; text: string }) => api.post<Demo>(`/admin/demos/${id}/notes`, { text }),
    onSuccess: () => (invalidate(), toast.success("Note added")),
    onError: (e) => toast.error(errorMessage(e)),
  });
  const delM = useMutation({
    mutationFn: (id: string) => api.del(`/admin/demos/${id}`),
    onSuccess: () => (setOpenId(null), invalidate(), toast.success("Demo request deleted")),
    onError: (e) => toast.error(errorMessage(e)),
  });

  const act = (action: DemoAction["action"]) => {
    if (!current) return;
    if (action === "propose" && (!pDate || !pTime)) {
      toast.error("Choose a proposed date and time first.");
      return;
    }
    actionM.mutate({ id: current.id, body: { action, message: msg || null, proposed_date: action === "propose" ? pDate : null, proposed_time: action === "propose" ? pTime : null } });
  };

  return (
    <div className="space-y-5" data-testid="admin-demos">
      <div className="grid gap-3 rounded-md bg-white border border-gray-200 p-4 md:grid-cols-[1.5fr_1fr]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input className="h-10 pl-9" placeholder="Search name, company, email, reference" value={search} onChange={(e) => setSearch(e.target.value)} data-testid="demos-search-input" />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="h-10 w-full" data-testid="demos-status-filter"><SelectValue>{(v) => STATUS_OPTS[v as string]}</SelectValue></SelectTrigger>
          <SelectContent>{Object.entries(STATUS_OPTS).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-gray-500" data-testid="demos-count">{list.data ? `${list.data.length} request${list.data.length === 1 ? "" : "s"}` : ""}</p>
        <Button variant="outline" onClick={exportCsv} disabled={exporting || !list.data?.length} data-testid="demos-export-button">
          {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSpreadsheet className="h-4 w-4 text-vtr-gold" />} Export CSV (current filters)
        </Button>
      </div>

      {list.isPending ? <LoadingRows /> : list.isError ? <ErrorState error={list.error} testId="demos-error" /> : !list.data.length ? (
        <EmptyState text="No demo requests match these filters." testId="demos-empty" />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {list.data.map((d) => (
            <button key={d.id} onClick={() => setOpenId(d.id)} className="rounded-md bg-white border border-gray-200 p-4 text-left transition-[border-color,box-shadow] hover:border-vtr-gold hover:shadow-md" data-testid={`demo-card-${d.reference}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold truncate">{d.company} <span className="font-normal text-gray-500">· {d.full_name}</span></p>
                  <p className="text-xs font-mono text-gray-500">{d.reference}</p>
                </div>
                <StatusBadge status={d.status} testId={`demo-status-${d.reference}`} />
              </div>
              <p className="mt-3 flex items-center gap-2 text-sm text-gray-700"><CalendarClock className="h-4 w-4 text-vtr-gold" /> {fmtDate(d.preferred_date)} · {DEMO_TIME_LABELS[d.preferred_time] ?? d.preferred_time} · {DEMO_MODE_LABELS[d.mode] ?? d.mode}</p>
              <p className="mt-1 text-xs text-gray-500 truncate">{d.services.map(serviceShort).join(", ")}</p>
            </button>
          ))}
        </div>
      )}

      <Sheet open={!!current} onOpenChange={(o) => !o && setOpenId(null)}>
        <SheetContent side="right" className="w-full sm:max-w-xl overflow-y-auto" data-testid="demo-detail-sheet">
          {current ? (
            <>
              <SheetHeader>
                <SheetTitle className="font-heading text-xl">{current.company}</SheetTitle>
                <SheetDescription className="font-mono text-xs">{current.reference} · submitted {fmtDateTime(current.created_at)}</SheetDescription>
              </SheetHeader>
              <div className="space-y-6 px-4 pb-8">
                <div className="flex flex-wrap items-center gap-3">
                  <StatusBadge status={current.status} testId="demo-detail-status" />
                  <EmailStatus label="Alert to VTR" status={current.notifications.business} />
                  <EmailStatus label="Customer ack" status={current.notifications.customer} />
                  {current.last_update_email ? <EmailStatus label="Last status email" status={current.last_update_email} /> : null}
                </div>
                <dl>
                  <DetailRow label="Name">{current.full_name}</DetailRow>
                  <DetailRow label="Email"><a className="underline" href={`mailto:${current.email}`}>{current.email}</a></DetailRow>
                  <DetailRow label="Phone"><a className="underline" href={`tel:${current.phone}`}>{current.phone}</a></DetailRow>
                  <DetailRow label="Services">{current.services.map(serviceLabel).join("\n")}</DetailRow>
                  <DetailRow label="Requested date">{fmtDate(current.preferred_date)}</DetailRow>
                  <DetailRow label="Requested time">{DEMO_TIME_LABELS[current.preferred_time] ?? current.preferred_time}</DetailRow>
                  <DetailRow label="Format">{DEMO_MODE_LABELS[current.mode] ?? current.mode}</DetailRow>
                  <DetailRow label="Location">{current.location}</DetailRow>
                  <DetailRow label="Comments">{current.comments}</DetailRow>
                  {current.status === "approved" ? <DetailRow label="Confirmed">{`${fmtDate(current.confirmed_date)} · ${DEMO_TIME_LABELS[current.confirmed_time ?? ""] ?? current.confirmed_time ?? ""}`}</DetailRow> : null}
                  {current.status === "proposed" ? <DetailRow label="Proposed">{`${fmtDate(current.proposed_date)} · ${DEMO_TIME_LABELS[current.proposed_time ?? ""] ?? current.proposed_time ?? ""}`}</DetailRow> : null}
                  {current.admin_message ? <DetailRow label="Last message">{current.admin_message}</DetailRow> : null}
                </dl>

                <div className="rounded-md border border-gray-200 bg-gray-50 p-4 space-y-3" data-testid="demo-actions">
                  <h3 className="font-heading font-semibold">Respond to this request</h3>
                  <Textarea rows={3} placeholder="Optional message included in the customer email" value={msg} onChange={(e) => setMsg(e.target.value)} data-testid="demo-action-message" />
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={() => act("approve")} disabled={actionM.isPending} className="bg-emerald-600 hover:bg-emerald-700 text-white" data-testid="demo-approve-button">
                      {actionM.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Approve
                    </Button>
                    <Button variant="destructive" onClick={() => act("decline")} disabled={actionM.isPending} data-testid="demo-decline-button"><X className="h-4 w-4" /> Decline</Button>
                  </div>
                  <div className="pt-3 border-t border-gray-200 space-y-2">
                    <p className="text-sm font-semibold">Propose another time</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <Input type="date" value={pDate} onChange={(e) => setPDate(e.target.value)} className="h-10 bg-white" data-testid="demo-propose-date" />
                      <Select value={pTime} onValueChange={setPTime}>
                        <SelectTrigger className="h-10 w-full bg-white" data-testid="demo-propose-time"><SelectValue placeholder="Time window">{(v) => (v ? DEMO_TIME_LABELS[v as string] : "Time window")}</SelectValue></SelectTrigger>
                        <SelectContent>{Object.entries(DEMO_TIME_LABELS).map(([k, l]) => <SelectItem key={k} value={k} data-testid={`demo-propose-time-${k}`}>{l}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <Button variant="outline" onClick={() => act("propose")} disabled={actionM.isPending} data-testid="demo-propose-button"><CalendarClock className="h-4 w-4" /> Send proposed time</Button>
                  </div>
                </div>

                {current.status === "approved" ? (
                  <Button variant="outline" onClick={() => downloadInvite(current)} data-testid="demo-invite-button">
                    <CalendarPlus className="h-4 w-4 text-vtr-gold" /> Download calendar invite (.ics)
                  </Button>
                ) : null}
                <div>
                  <h3 className="font-heading font-semibold mb-2">Attachments</h3>
                  <AttachmentList items={current.attachments} testId="demo-attachments" />
                </div>
                <div>
                  <h3 className="font-heading font-semibold mb-2">Private notes</h3>
                  <NotesBox notes={current.notes} pending={noteM.isPending} onAdd={(text) => noteM.mutateAsync({ id: current.id, text })} testId="demo-notes" />
                </div>
                <div className="pt-4 border-t border-gray-200">
                  <Button variant="destructive" size="sm" disabled={delM.isPending} onClick={() => window.confirm(`Permanently delete ${current.reference}?`) && delM.mutate(current.id)} data-testid="demo-delete-button">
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
