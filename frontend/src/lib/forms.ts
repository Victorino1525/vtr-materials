// Sends form submissions by email through Web3Forms (no backend needed).
import { ApiError } from "@/lib/api";
import { DEMO_MODE_LABELS, DEMO_TIME_LABELS, serviceLabel, URGENCY_LABELS } from "@/content/services";
import type { ContactCreate, DemoCreate, QuoteCreate, SubmissionReceipt } from "@/lib/types";

// Public access key from web3forms.com, registered to Victor@VTRNDT.com. Safe to commit.
const ACCESS_KEY = "bfea2f7c-3880-49c2-91b0-b98b5a0f0e2d";

const FALLBACK = "We couldn't send your request. Please email Victor@VTRNDT.com.";

export async function sendForm(kind: SubmissionReceipt["kind"], data: QuoteCreate | DemoCreate | ContactCreate): Promise<SubmissionReceipt> {
  const { website, ...fields } = data;
  if (!ACCESS_KEY || website) throw new ApiError(400, { detail: FALLBACK });

  const reference = `${{ quote: "Q", demo: "D", contact: "M" }[kind]}-${Date.now().toString(36).toUpperCase()}`;
  const labels: Record<string, Record<string, string>> = { urgency: URGENCY_LABELS, preferred_time: DEMO_TIME_LABELS, mode: DEMO_MODE_LABELS };
  const message: Record<string, string> = {};
  for (const [key, value] of Object.entries(fields)) {
    if (!value) continue;
    message[key] = Array.isArray(value) ? value.map(serviceLabel).join(", ") : (labels[key]?.[value] ?? value);
  }

  if (message.subject) {
    message.topic = message.subject; // "subject" is used for the email subject line below
    delete message.subject;
  }

  const res = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ ...message, access_key: ACCESS_KEY, subject: `Website ${kind} request ${reference}`, from_name: "VTR NDT website", reference }),
  });
  const result = (await res.json().catch(() => null)) as { success?: boolean } | null;
  if (!res.ok || !result?.success) throw new ApiError(res.status, { detail: FALLBACK });
  return { reference, kind, business_email_status: "sent", customer_email_status: "not_applicable" };
}
