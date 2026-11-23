import { useCallback, useMemo } from "react";
import { useAuth } from "@clerk/react";
import { apiBlob, apiDelete, apiGet, apiPatch, apiPost, type Headers } from "@/lib/api";

/** Admin API calls with the Clerk session token attached. */
export function useAdminApi() {
  const { getToken } = useAuth();
  const auth = useCallback(async (): Promise<Headers> => {
    const token = await getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, [getToken]);

  return useMemo(
    () => ({
      get: async <T,>(path: string) => apiGet<T>(path, await auth()),
      post: async <T,>(path: string, body?: unknown) => apiPost<T>(path, body, await auth()),
      patch: async <T,>(path: string, body?: unknown) => apiPatch<T>(path, body, await auth()),
      del: async (path: string) => apiDelete<void>(path, await auth()),
      download: async (fileId: string, filename: string) => {
        const blob = await apiBlob(`/admin/files/${fileId}`, await auth());
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      },
    }),
    [auth],
  );
}
