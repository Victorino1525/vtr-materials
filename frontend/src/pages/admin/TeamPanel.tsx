import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { errorMessage } from "@/lib/api";
import type { TeamList, TeamUser } from "@/lib/types";
import { useAdminApi } from "@/lib/useAdminApi";
import { ErrorState, LoadingRows, cap } from "@/pages/admin/shared";

export default function TeamPanel() {
  const api = useAdminApi();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin", "team"], queryFn: () => api.get<TeamList>("/users") });
  const m = useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) => api.patch<TeamUser>(`/users/${id}/role`, { role }),
    onSuccess: () => (qc.invalidateQueries({ queryKey: ["admin", "team"] }), toast.success("Role updated")),
    onError: (e) => toast.error(errorMessage(e)),
  });
  if (q.isPending) return <LoadingRows />;
  if (q.isError) return <ErrorState error={q.error} testId="team-error" />;
  return (
    <div className="space-y-4" data-testid="admin-team">
      <p className="text-sm text-gray-600">People who have signed in. Only <strong>admins</strong> can open this dashboard; members have no access until promoted.</p>
      <ul className="rounded-md bg-white border border-gray-200 divide-y divide-gray-100">
        {q.data.users.map((u) => (
          <li key={u.user_id} className="flex items-center gap-3 px-4 py-3" data-testid={`team-user-${u.user_id}`}>
            <span className="flex-1 truncate text-sm">{u.email ?? u.user_id}</span>
            <Select value={u.role} onValueChange={(role) => m.mutate({ id: u.user_id, role })}>
              <SelectTrigger className="h-9 w-36" data-testid={`team-role-select-${u.user_id}`}><SelectValue>{(v) => cap(v as string)}</SelectValue></SelectTrigger>
              <SelectContent>{q.data.roles.map((r) => <SelectItem key={r} value={r}>{cap(r)}</SelectItem>)}</SelectContent>
            </Select>
          </li>
        ))}
      </ul>
    </div>
  );
}
