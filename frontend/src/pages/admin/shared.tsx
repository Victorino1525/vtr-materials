import { useState } from "react";
import { Download, Loader2, Paperclip, StickyNote } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage } from "@/lib/api";
import type { Attachment, Note } from "@/lib/types";
import { useAdminApi } from "@/lib/useAdminApi";
import { cn } from "@/lib/utils";

export const QUOTE_STATUSES = ["new", "reviewing", "quoted", "approved", "closed"] as const;
export const DEMO_STATUSES = ["pending", "approved", "declined", "proposed"] as const;
export const MESSAGE_STATUSES = ["new", "read", "resolved"] as const;

const STATUS_STYLE: Record<string, string> = {
  new: "bg-amber-100 text-amber-900 border-amber-300",
  reviewing: "bg-sky-100 text-sky-900 border-sky-300",
  quoted: "bg-violet-100 text-violet-900 border-violet-300",
  approved: "bg-emerald-100 text-emerald-900 border-emerald-300",
  closed: "bg-gray-200 text-gray-700 border-gray-300",
  pending: "bg-amber-100 text-amber-900 border-amber-300",
  declined: "bg-red-100 text-red-800 border-red-300",
  proposed: "bg-sky-100 text-sky-900 border-sky-300",
  read: "bg-sky-100 text-sky-900 border-sky-300",
  resolved: "bg-emerald-100 text-emerald-900 border-emerald-300",
};

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function StatusBadge({ status, testId }: { status: string; testId?: string }) {
  return (
    <Badge variant="outline" className={cn("capitalize font-semibold", STATUS_STYLE[status])} data-testid={testId}>
      {status}
    </Badge>
  );
}

const EMAIL_LABEL: Record<string, string> = {
  sent: "Sent", not_configured: "Setup required", paused: "Paused (billing)", failed: "Failed", pending: "Pending", not_applicable: "—",
};

export function EmailStatus({ label, status }: { label: string; status: string }) {
  const tone = status === "sent" ? "text-emerald-700" : status === "not_applicable" ? "text-gray-400" : "text-amber-700";
  return (
    <span className="text-xs text-gray-500">
      {label}: <span className={cn("font-semibold", tone)}>{EMAIL_LABEL[status] ?? status}</span>
    </span>
  );
}

export function fmtDateTime(iso: string) {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? iso : d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export function fmtDate(ymd: string | null | undefined) {
  if (!ymd) return "—";
  const d = new Date(`${ymd}T12:00:00`);
  return isNaN(d.getTime()) ? ymd : d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

export function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[130px_1fr] gap-3 py-2 border-b border-gray-100 text-sm">
      <dt className="text-gray-500">{label}</dt>
      <dd className="text-gray-900 whitespace-pre-wrap break-words">{children || "—"}</dd>
    </div>
  );
}

export function AttachmentList({ items, testId }: { items: Attachment[]; testId: string }) {
  const api = useAdminApi();
  const [busy, setBusy] = useState<string | null>(null);
  if (!items.length) return <p className="text-sm text-gray-500">No attachments.</p>;
  return (
    <ul className="space-y-2" data-testid={testId}>
      {items.map((a) => (
        <li key={a.id} className="flex items-center gap-3 rounded border border-gray-200 bg-white px-3 py-2 text-sm">
          <Paperclip className="h-4 w-4 text-vtr-gold" />
          <span className="flex-1 truncate">{a.filename}</span>
          <span className="text-xs text-gray-500">{(a.size / 1024).toFixed(0)} KB</span>
          <Button
            size="sm"
            variant="outline"
            disabled={busy === a.id}
            data-testid={`${testId}-download-${a.id}`}
            onClick={async () => {
              setBusy(a.id);
              try {
                await api.download(a.id, a.filename);
              } catch (e) {
                toast.error(errorMessage(e, "Download failed"));
              } finally {
                setBusy(null);
              }
            }}
          >
            {busy === a.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />} Download
          </Button>
        </li>
      ))}
    </ul>
  );
}

export function NotesBox({ notes, onAdd, pending, testId }: { notes: Note[]; onAdd: (text: string) => Promise<unknown>; pending: boolean; testId: string }) {
  const [text, setText] = useState("");
  return (
    <div className="space-y-3" data-testid={testId}>
      {notes.length ? (
        <ul className="space-y-2">
          {notes.map((n) => (
            <li key={n.id} className="rounded border-l-4 border-vtr-gold bg-amber-50/60 px-3 py-2 text-sm">
              <p className="whitespace-pre-wrap text-gray-900">{n.text}</p>
              <p className="mt-1 text-xs text-gray-500">{fmtDateTime(n.created_at)}{n.author ? ` · ${n.author}` : ""}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-gray-500 flex items-center gap-2"><StickyNote className="h-4 w-4" /> No private notes yet.</p>
      )}
      <Textarea rows={3} placeholder="Add a private note (visible to admins only)" value={text} onChange={(e) => setText(e.target.value)} data-testid={`${testId}-input`} />
      <Button
        size="sm"
        disabled={!text.trim() || pending}
        onClick={async () => {
          await onAdd(text.trim());
          setText("");
        }}
        data-testid={`${testId}-add-button`}
      >
        {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null} Add note
      </Button>
    </div>
  );
}

export function EmptyState({ text, testId }: { text: string; testId: string }) {
  return <div className="rounded-md border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500" data-testid={testId}>{text}</div>;
}

export function ErrorState({ error, testId }: { error: unknown; testId: string }) {
  return <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert" data-testid={testId}>{errorMessage(error, "Could not load data.")}</div>;
}

export function LoadingRows() {
  return (
    <div className="space-y-2" aria-busy>
      {[0, 1, 2, 3].map((i) => <div key={i} className="h-12 animate-pulse rounded bg-gray-200/70" />)}
    </div>
  );
}
