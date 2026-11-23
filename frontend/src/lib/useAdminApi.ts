import { useCallback, useMemo } from "react";
import { useAuth } from "@clerk/react";
import { apiBlob, apiDelete, apiGet, apiPatch, apiPost, apiUpload, type Headers } from "@/lib/api";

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
      upload: async <T,>(path: string, form: FormData) => apiUpload<T>(path, form, await auth()),
      downloadPath: async (path: string, filename: string) => saveBlob(await apiBlob(path, await auth()), filename),
      download: async (fileId: string, filename: string) => saveBlob(await apiBlob(`/admin/files/${fileId}`, await auth()), filename),
    }),
    [auth],
  );
}

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
