import { asset } from "@/lib/asset";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Show, UserButton, useAuth } from "@clerk/react";
import { LayoutDashboard, FileText, CalendarClock, MessageSquare, Users, ShieldAlert, ExternalLink } from "lucide-react";
import Seo from "@/components/Seo";
import { ApiError } from "@/lib/api";
import type { Me } from "@/lib/types";
import { useAdminApi } from "@/lib/useAdminApi";
import { cn } from "@/lib/utils";
import OverviewPanel from "@/pages/admin/OverviewPanel";
import QuotesPanel from "@/pages/admin/QuotesPanel";
import DemosPanel from "@/pages/admin/DemosPanel";
import MessagesPanel from "@/pages/admin/MessagesPanel";
import TeamPanel from "@/pages/admin/TeamPanel";
import { LoadingRows } from "@/pages/admin/shared";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "quotes", label: "Quote Requests", icon: FileText },
  { id: "demos", label: "Demo Requests", icon: CalendarClock },
  { id: "messages", label: "Contact Messages", icon: MessageSquare },
  { id: "team", label: "Team", icon: Users },
] as const;

function Dashboard() {
  const api = useAdminApi();
  const { isLoaded } = useAuth();
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((t) => t.id === params.get("tab"))?.id ?? "overview";
  const go = (id: string) => setParams({ tab: id });
  const me = useQuery({ queryKey: ["admin", "me"], queryFn: () => api.get<Me>("/me"), enabled: isLoaded, retry: false });

  if (me.isPending) return <div className="p-10"><LoadingRows /></div>;
  if (me.isError || me.data.role !== "admin") {
    const msg = me.error instanceof ApiError && me.error.status === 503 ? "Sign-in service is not configured." : "This account is not authorized to access the VTR admin dashboard.";
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-6" data-testid="admin-access-denied">
        <div className="max-w-md rounded-md bg-white border border-gray-200 border-t-4 border-t-red-500 p-8 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-red-500" />
          <h1 className="mt-4 font-heading text-xl font-bold">Access restricted</h1>
          <p className="mt-2 text-sm text-gray-600">{msg}{me.data?.email ? ` (signed in as ${me.data.email})` : ""}</p>
          <div className="mt-6 flex items-center justify-center gap-4"><UserButton /><Link to="/" className="text-sm underline" data-testid="access-denied-home-link">Back to website</Link></div>
        </div>
      </div>
    );
  }

  const Panel = { overview: () => <OverviewPanel go={go} />, quotes: QuotesPanel, demos: DemosPanel, messages: MessagesPanel, team: TeamPanel }[tab];
  const title = TABS.find((t) => t.id === tab)!.label;
  return (
    <div className="min-h-screen bg-gray-100 lg:grid lg:grid-cols-[250px_1fr]" data-testid="admin-dashboard">
      <aside className="bg-[#111111] text-gray-300 lg:min-h-screen lg:sticky lg:top-0 flex lg:flex-col">
        <div className="hidden lg:block px-6 py-6 border-b border-white/10">
          <img src={asset("/img/vtr-logo-light.png")} alt="VTR logo" className="h-9 w-auto" />
          <p className="mt-2 eyebrow text-[10px] text-vtr-bright">Admin Dashboard</p>
        </div>
        <nav className="flex lg:flex-col gap-1 p-2 lg:p-4 overflow-x-auto flex-1" aria-label="Admin">
          {TABS.map((t) => {
            const Icon = t.icon;
            const on = t.id === tab;
            return (
              <button key={t.id} onClick={() => go(t.id)} data-testid={`admin-tab-${t.id}`} aria-current={on ? "page" : undefined}
                className={cn("flex items-center gap-3 whitespace-nowrap rounded px-3 py-2.5 text-sm font-medium transition-colors", on ? "bg-vtr-gold text-vtr-black" : "hover:bg-white/5 hover:text-white")}>
                <Icon className="h-4 w-4" /> {t.label}
              </button>
            );
          })}
        </nav>
        <div className="hidden lg:block p-4 border-t border-white/10">
          <Link to="/" className="flex items-center gap-2 text-sm hover:text-vtr-bright" data-testid="admin-view-site-link"><ExternalLink className="h-4 w-4" /> View website</Link>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 bg-white border-b border-gray-200 px-4 sm:px-8 h-16">
          <h1 className="font-heading text-lg sm:text-xl font-bold" data-testid="admin-page-title">{title}</h1>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-sm text-gray-500" data-testid="admin-user-email">{me.data.email}</span>
            <UserButton />
          </div>
        </header>
        <main className="p-4 sm:p-8"><Panel /></main>
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <>
      <Seo title="Admin Dashboard | VTR NDT" description="Restricted." noindex />
      <Show when="signed-in"><Dashboard /></Show>
      <Show when="signed-out"><Navigate to="/sign-in" replace /></Show>
    </>
  );
}
