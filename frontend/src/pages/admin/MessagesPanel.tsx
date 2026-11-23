import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, Mail, Trash2, CheckCheck, Eye } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { errorMessage } from "@/lib/api";
import type { ContactMessage, MessageStatus } from "@/lib/types";
import { useAdminApi } from "@/lib/useAdminApi";
import { EmailStatus, EmptyState, ErrorState, LoadingRows, MESSAGE_STATUSES, StatusBadge, cap, fmtDateTime } from "@/pages/admin/shared";
import { cn } from "@/lib/utils";

const STATUS_OPTS: Record<string, string> = { all: "All messages", ...Object.fromEntries(MESSAGE_STATUSES.map((s) => [s, cap(s)])) };

export default function MessagesPanel() {
  const api = useAdminApi();
  const qc = useQueryClient();
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const params = new URLSearchParams();
  if (status !== "all") params.set("status", status);
  if (search.trim()) params.set("q", search.trim());
  const qs = params.toString();
  const list = useQuery({ queryKey: ["admin", "messages", qs], queryFn: () => api.get<ContactMessage[]>(`/admin/messages${qs ? `?${qs}` : ""}`) });
  const invalidate = () => qc.invalidateQueries({ queryKey: ["admin"] });
  const upd = useMutation({
    mutationFn: ({ id, status }: { id: string; status: MessageStatus }) => api.patch<ContactMessage>(`/admin/messages/${id}`, { status }),
    onSuccess: (m) => (invalidate(), toast.success(`Marked ${m.status}`)),
    onError: (e) => toast.error(errorMessage(e)),
  });
  const del = useMutation({
    mutationFn: (id: string) => api.del(`/admin/messages/${id}`),
    onSuccess: () => (invalidate(), toast.success("Message deleted")),
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <div className="space-y-5" data-testid="admin-messages">
      <div className="grid gap-3 rounded-md bg-white border border-gray-200 p-4 md:grid-cols-[1.5fr_1fr]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input className="h-10 pl-9" placeholder="Search by customer, company, email or subject" value={search} onChange={(e) => setSearch(e.target.value)} data-testid="messages-search-input" />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="h-10 w-full" data-testid="messages-status-filter"><SelectValue>{(v) => STATUS_OPTS[v as string]}</SelectValue></SelectTrigger>
          <SelectContent>{Object.entries(STATUS_OPTS).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      {list.isPending ? <LoadingRows /> : list.isError ? <ErrorState error={list.error} testId="messages-error" /> : !list.data.length ? (
        <EmptyState text="No messages match these filters." testId="messages-empty" />
      ) : (
        <ul className="space-y-3">
          {list.data.map((m) => {
            const open = openId === m.id;
            return (
              <li key={m.id} className={cn("rounded-md bg-white border transition-colors", m.status === "new" ? "border-l-4 border-l-vtr-gold border-gray-200" : "border-gray-200")} data-testid={`message-item-${m.reference}`}>
                <button className="w-full flex items-start gap-3 p-4 text-left" onClick={() => setOpenId(open ? null : m.id)} aria-expanded={open} data-testid={`message-toggle-${m.reference}`}>
                  <div className="flex-1 min-w-0">
                    <p className={cn("truncate", m.status === "new" ? "font-bold" : "font-semibold")}>{m.subject}</p>
                    <p className="text-xs text-gray-500 truncate">{m.name}{m.company ? ` · ${m.company}` : ""} · {fmtDateTime(m.created_at)}</p>
                  </div>
                  <StatusBadge status={m.status} testId={`message-status-${m.reference}`} />
                </button>
                {open ? (
                  <div className="border-t border-gray-100 px-4 pb-4 pt-3 space-y-3">
                    <p className="whitespace-pre-wrap text-sm text-gray-800" data-testid="message-body">{m.message}</p>
                    <div className="text-sm text-gray-600 flex flex-wrap gap-x-5 gap-y-1">
                      <a href={`mailto:${m.email}`} className="inline-flex items-center gap-1 underline"><Mail className="h-3.5 w-3.5" /> {m.email}</a>
                      {m.phone ? <a href={`tel:${m.phone}`} className="underline">{m.phone}</a> : null}
                      <span className="font-mono text-xs">{m.reference}</span>
                      <EmailStatus label="Forwarded" status={m.notifications.business} />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" variant="outline" disabled={upd.isPending || m.status === "read"} onClick={() => upd.mutate({ id: m.id, status: "read" })} data-testid={`message-mark-read-${m.reference}`}><Eye className="h-4 w-4" /> Mark read</Button>
                      <Button size="sm" disabled={upd.isPending || m.status === "resolved"} onClick={() => upd.mutate({ id: m.id, status: "resolved" })} data-testid={`message-mark-resolved-${m.reference}`}><CheckCheck className="h-4 w-4" /> Mark resolved</Button>
                      <Button size="sm" variant="ghost" className="text-red-600" disabled={del.isPending} onClick={() => window.confirm("Delete this message permanently?") && del.mutate(m.id)} data-testid={`message-delete-${m.reference}`}><Trash2 className="h-4 w-4" /> Delete</Button>
                    </div>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
