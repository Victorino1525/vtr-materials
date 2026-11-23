import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { Label } from "@/components/ui/label";
import { SERVICES } from "@/content/services";
import { cn } from "@/lib/utils";

export function Field({ id, label, required, error, hint, children }: { id: string; label: string; required?: boolean; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-sm font-semibold text-vtr-black">
        {label} {required ? <span className="text-vtr-gold" aria-hidden>*</span> : <span className="font-normal text-gray-400">(optional)</span>}
      </Label>
      {children}
      {hint && !error ? <p className="text-xs text-gray-500">{hint}</p> : null}
      {error ? <p id={`${id}-error`} className="text-sm text-red-600" role="alert" data-testid={`${id}-error`}>{error}</p> : null}
    </div>
  );
}

export const inputCls = "h-11 bg-white border-gray-300 focus-visible:border-vtr-gold focus-visible:ring-vtr-gold/30";

/** Multi-select service picker rendered as toggle cards. */
export function ServiceChecklist({ value, onChange, error, idPrefix }: { value: string[]; onChange: (v: string[]) => void; error?: string; idPrefix: string }) {
  const toggle = (slug: string) => onChange(value.includes(slug) ? value.filter((s) => s !== slug) : [...value, slug]);
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-vtr-black mb-2">
        Services <span className="text-vtr-gold" aria-hidden>*</span> <span className="font-normal text-gray-500">— select all that apply</span>
      </legend>
      <div className="grid gap-2 sm:grid-cols-2" role="group">
        {SERVICES.map((s) => {
          const on = value.includes(s.slug);
          const Icon = s.icon;
          return (
            <button
              type="button"
              key={s.slug}
              role="checkbox"
              aria-checked={on}
              onClick={() => toggle(s.slug)}
              data-testid={`${idPrefix}-service-${s.slug}`}
              className={cn(
                "flex items-center gap-3 rounded-md border px-3 py-3 text-left text-sm transition-[border-color,background-color,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-vtr-gold",
                on ? "border-vtr-gold bg-vtr-gold/10 shadow-[inset_3px_0_0_#D4A000]" : "border-gray-300 bg-white hover:border-vtr-gold/60",
              )}
            >
              <Icon className="h-5 w-5 text-vtr-gold shrink-0" strokeWidth={1.6} />
              <span className="flex-1 font-medium text-vtr-black">{s.name}</span>
              <span className={cn("flex h-5 w-5 items-center justify-center rounded border", on ? "bg-vtr-gold border-vtr-gold" : "border-gray-300")}>
                {on ? <Check className="h-3.5 w-3.5 text-vtr-black" /> : null}
              </span>
            </button>
          );
        })}
      </div>
      {error ? <p className="mt-2 text-sm text-red-600" role="alert" data-testid={`${idPrefix}-services-error`}>{error}</p> : null}
    </fieldset>
  );
}

/** Hidden field bots tend to fill. */
export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
      <label htmlFor="website">Website</label>
      <input id="website" name="website" tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_RE = /^[+()\d\s.-]{7,40}$/;
