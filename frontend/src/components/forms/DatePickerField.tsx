import { useState } from "react";
import { format, parseISO } from "date-fns";
import { CalendarDays } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

/** Calendar date picker producing YYYY-MM-DD. `minDate` (YYYY-MM-DD) disables earlier days. */
export default function DatePickerField({ id, value, onChange, minDate, placeholder = "Select a date", invalid }: { id: string; value: string; onChange: (v: string) => void; minDate?: string; placeholder?: string; invalid?: boolean }) {
  const [open, setOpen] = useState(false);
  const selected = value ? parseISO(value) : undefined;
  const min = minDate ? parseISO(minDate) : new Date(new Date().toDateString());
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        id={id}
        data-testid={`${id}-trigger`}
        aria-invalid={invalid || undefined}
        className={cn(
          "flex h-11 w-full items-center gap-2 rounded-md border bg-white px-3 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-vtr-gold",
          invalid ? "border-red-500" : "border-gray-300 hover:border-vtr-gold",
          !value && "text-gray-500",
        )}
      >
        <CalendarDays className="h-4 w-4 text-vtr-gold" />
        {selected ? format(selected, "EEEE, MMMM d, yyyy") : placeholder}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start" data-testid={`${id}-calendar`}>
        <Calendar
          mode="single"
          selected={selected}
          onSelect={(d) => {
            if (d) onChange(format(d, "yyyy-MM-dd"));
            setOpen(false);
          }}
          disabled={{ before: min }}
          defaultMonth={selected ?? min}
        />
        {value ? (
          <div className="border-t p-2 text-right">
            <button type="button" className="text-xs text-gray-500 hover:text-vtr-black" onClick={() => (onChange(""), setOpen(false))} data-testid={`${id}-clear`}>
              Clear date
            </button>
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
