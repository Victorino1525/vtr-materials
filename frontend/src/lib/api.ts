// Typed fetch layer over the FastAPI backend. Base is the relative "/api" prefix so the
// same code works in dev (Vite proxies /api → :8001) and behind a single origin in prod.
const BASE = "/api";

export class ApiError extends Error {
  status: number;
  body: unknown;

  constructor(status: number, body: unknown) {
    super(`request failed with ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

type JsonBody = unknown;
export type Headers = Record<string, string>;

async function send(method: string, path: string, init: { body?: BodyInit; headers?: Headers }): Promise<Response> {
  const res = await fetch(`${BASE}${path}`, { method, headers: init.headers, body: init.body });
  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new ApiError(res.status, errBody);
  }
  return res;
}

async function request<T>(method: string, path: string, body?: JsonBody, headers: Headers = {}): Promise<T> {
  const res = await send(method, path, {
    headers: body === undefined ? headers : { ...headers, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

// The response type is yours to declare: nothing infers across the Python boundary, so a
// TS interface here mirrors the endpoint's Pydantic model by hand — keep the two in sync.
export const apiGet = <T>(path: string, headers?: Headers) => request<T>("GET", path, undefined, headers);
export const apiPost = <T>(path: string, body?: JsonBody, headers?: Headers) =>
  request<T>("POST", path, body ?? null, headers);
export const apiPut = <T>(path: string, body?: JsonBody, headers?: Headers) =>
  request<T>("PUT", path, body ?? null, headers);
export const apiPatch = <T>(path: string, body?: JsonBody, headers?: Headers) =>
  request<T>("PATCH", path, body ?? null, headers);
export const apiDelete = <T>(path: string, headers?: Headers) => request<T>("DELETE", path, undefined, headers);

/** Multipart submit (browser sets the boundary header itself). */
export async function apiUpload<T>(path: string, form: FormData, headers?: Headers): Promise<T> {
  const res = await send("POST", path, { body: form, headers });
  return (await res.json()) as T;
}

/** Authenticated binary download (admin attachments). */
export async function apiBlob(path: string, headers?: Headers): Promise<Blob> {
  const res = await send("GET", path, { headers });
  return res.blob();
}

/** Human-readable message from any error thrown by this module. */
export function errorMessage(err: unknown, fallback = "Something went wrong. Please try again."): string {
  if (err instanceof ApiError) {
    if (err.status === 429) return "Too many submissions from this connection. Please wait a few minutes and try again.";
    const detail = (err.body as { detail?: unknown } | null)?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail) && detail.length) {
      const first = detail[0] as { msg?: string; loc?: unknown[] };
      const field = Array.isArray(first.loc) ? String(first.loc[first.loc.length - 1] ?? "") : "";
      return `${field ? field.replace(/_/g, " ") + ": " : ""}${first.msg ?? "Invalid input"}`;
    }
    if (err.status >= 500) return "Our server had a problem processing this request. Please try again shortly.";
  }
  if (err instanceof TypeError) return "Could not reach the server. Check your connection and try again.";
  return fallback;
}
