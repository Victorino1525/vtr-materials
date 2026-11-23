import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import type { SiteConfig } from "@/lib/types";
import { SITE } from "@/content/site";

/** Business contact info from backend env, falling back to content defaults (static preview safe). */
export function useSiteConfig() {
  const q = useQuery({
    queryKey: ["site-config"],
    queryFn: () => apiGet<SiteConfig>("/site/config"),
    staleTime: 5 * 60_000,
    retry: 1,
  });
  const live = q.isError ? undefined : q.data;
  return {
    email: live?.email ?? SITE.email,
    phone: live?.phone ?? SITE.phone,
    website: live?.website ?? SITE.website,
    emailConfigured: live?.email_configured,
    today: live?.today,
  };
}

export function telHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
