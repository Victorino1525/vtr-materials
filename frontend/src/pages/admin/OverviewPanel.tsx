import { useQuery } from "@tanstack/react-query";
import { FileText, CalendarClock, MessageSquare, Inbox, AlertTriangle } from "lucide-react";
import type { Overview } from "@/lib/types";
import { useAdminApi } from "@/lib/useAdminApi";
import { serviceShort } from "@/content/services";
import { ErrorState, LoadingRows, StatusBadge, fmtDateTime } from "@/pages/admin/shared";

export default function OverviewPanel({ go }: { go: (tab: string) => void }) {
  const api = useAdminApi();
  const q = useQuery({ queryKey: ["admin", "overview"], queryFn: () => api.get<Overview>("/admin/overview") });
  if (q.isPending) return <LoadingRows />;
  if (q.isError) return <ErrorState error={q.error} testId="overview-error" />;
  const o = q.data;
  const stats = [
    { label: "Total quote requests", value: o.total_quotes, icon: FileText, tab: "quotes", id: "total-quotes" },
    { label: "New inquiries", value: o.new_quotes, icon: Inbox, tab: "quotes", id: "new-quotes" },
    { label: "Pending demo requests", value: o.pending_demos, icon: CalendarClock, tab: "demos", id: "pending-demos" },
    { label: "Unread messages", value: o.new_messages, icon: MessageSquare, tab: "messages", id: "new-messages" },
  ];
  return (
    <div className="space-y-8" data-testid="admin-overview">
      {!o.email_configured ? (
        <div className="flex gap-3 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900" data-testid="email-setup-warning">
          <AlertTriangle className="h-5 w-5 shrink-0" /> Email delivery is not configured. Submissions are saved, but notification emails are not being sent.
        </div>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <button key={s.id} onClick={() => go(s.tab)} className="group rounded-md bg-white border border-gray-200 p-5 text-left transition-[border-color,box-shadow] hover:border-vtr-gold hover:shadow-md" data-testid={`stat-${s.id}`}>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">{s.label}</span>
                <Icon className="h-5 w-5 text-vtr-gold" />
              </div>
              <p className="mt-3 font-heading text-4xl font-bold text-vtr-black" data-testid={`stat-${s.id}-value`}>{s.value}</p>
            </button>
          );
        })}
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-md bg-white border border-gray-200">
          <header className="flex items-center justify-between border-b border-gray-200 px-5 py-3">
            <h2 className="font-heading font-semibold">Recent quote requests</h2>
            <button className="text-sm text-vtr-gold font-semibold hover:underline" onClick={() => go("quotes")} data-testid="overview-view-quotes">View all</button>
          </header>
          <ul className="divide-y divide-gray-100">
            {o.recent_quotes.length ? o.recent_quotes.map((r) => (
              <li key={r.id} className="px-5 py-3 flex items-center gap-3 text-sm">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{r.company} <span className="font-normal text-gray-500">· {r.full_name}</span></p>
                  <p className="text-xs text-gray-500 truncate">{r.reference} · {r.services.map(serviceShort).join(", ")}</p>
                </div>
                <StatusBadge status={r.status} />
              </li>
            )) : <li className="px-5 py-6 text-sm text-gray-500">No quote requests yet.</li>}
          </ul>
        </section>
        <section className="rounded-md bg-white border border-gray-200">
          <header className="flex items-center justify-between border-b border-gray-200 px-5 py-3">
            <h2 className="font-heading font-semibold">Recent customer messages</h2>
            <button className="text-sm text-vtr-gold font-semibold hover:underline" onClick={() => go("messages")} data-testid="overview-view-messages">View all</button>
          </header>
          <ul className="divide-y divide-gray-100">
            {o.recent_messages.length ? o.recent_messages.map((m) => (
              <li key={m.id} className="px-5 py-3 flex items-center gap-3 text-sm">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{m.subject}</p>
                  <p className="text-xs text-gray-500 truncate">{m.name}{m.company ? ` · ${m.company}` : ""} · {fmtDateTime(m.created_at)}</p>
                </div>
                <StatusBadge status={m.status} />
              </li>
            )) : <li className="px-5 py-6 text-sm text-gray-500">No messages yet.</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
