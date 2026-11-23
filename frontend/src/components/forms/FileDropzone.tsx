import { useRef, useState, type DragEvent } from "react";
import { UploadCloud, FileText, X } from "lucide-react";
import { cn } from "@/lib/utils";

export const MAX_FILES = 5;
export const MAX_FILE_MB = 10;
export const ACCEPT_EXT = [".pdf", ".png", ".jpg", ".jpeg", ".webp", ".heic", ".doc", ".docx", ".xls", ".xlsx", ".csv", ".txt", ".dwg", ".dxf"];

function fmt(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function FileDropzone({ files, onChange, testId }: { files: File[]; onChange: (f: File[]) => void; testId: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const add = (list: FileList | null) => {
    if (!list) return;
    const next = [...files];
    const problems: string[] = [];
    for (const f of Array.from(list)) {
      const ext = f.name.slice(f.name.lastIndexOf(".")).toLowerCase();
      if (!ACCEPT_EXT.includes(ext)) problems.push(`${f.name}: unsupported file type`);
      else if (f.size > MAX_FILE_MB * 1024 * 1024) problems.push(`${f.name}: larger than ${MAX_FILE_MB} MB`);
      else if (next.length >= MAX_FILES) problems.push(`Only ${MAX_FILES} files allowed`);
      else if (!next.some((x) => x.name === f.name && x.size === f.size)) next.push(f);
    }
    setError(problems.length ? problems.join(" · ") : null);
    onChange(next);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    add(e.dataTransfer.files);
  };

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => input.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), input.current?.click())}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
        data-testid={`${testId}-dropzone`}
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed px-6 py-8 text-center cursor-pointer transition-[border-color,background-color] duration-200 focus-visible:outline-2 focus-visible:outline-vtr-gold",
          drag ? "border-vtr-gold bg-vtr-gold/10" : "border-gray-300 bg-vtr-mist hover:border-vtr-gold",
        )}
      >
        <UploadCloud className="h-8 w-8 text-vtr-gold" />
        <p className="font-heading font-semibold text-vtr-black">Drag & drop files here, or click to browse</p>
        <p className="text-xs text-gray-500">PDF, drawings (DWG/DXF), photos, Word/Excel, CSV · up to {MAX_FILES} files · {MAX_FILE_MB} MB each</p>
        <input
          ref={input}
          type="file"
          multiple
          accept={ACCEPT_EXT.join(",")}
          className="hidden"
          onChange={(e) => {
            add(e.target.files);
            e.target.value = "";
          }}
          data-testid={`${testId}-input`}
        />
      </div>
      {error ? <p className="mt-2 text-sm text-red-600" role="alert" data-testid={`${testId}-error`}>{error}</p> : null}
      {files.length ? (
        <ul className="mt-3 space-y-2" data-testid={`${testId}-list`}>
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`} className="flex items-center gap-3 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm">
              <FileText className="h-4 w-4 text-vtr-gold shrink-0" />
              <span className="truncate flex-1">{f.name}</span>
              <span className="text-gray-500 text-xs">{fmt(f.size)}</span>
              <button
                type="button"
                onClick={() => onChange(files.filter((_, j) => j !== i))}
                className="rounded p-1 text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                aria-label={`Remove ${f.name}`}
                data-testid={`${testId}-remove-${i}`}
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
