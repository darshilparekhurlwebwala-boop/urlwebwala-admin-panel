"use client";

import { ChangeEvent, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const statusStyles: Record<string, { select: string; option: string }> = {
  new: { select: "border-blue-300 bg-blue-50 text-blue-700", option: "bg-blue-50 text-blue-700" },
  active: { select: "border-emerald-300 bg-emerald-50 text-emerald-700", option: "bg-emerald-50 text-emerald-700" },
  published: { select: "border-emerald-300 bg-emerald-50 text-emerald-700", option: "bg-emerald-50 text-emerald-700" },
  completed: { select: "border-emerald-300 bg-emerald-50 text-emerald-700", option: "bg-emerald-50 text-emerald-700" },
  deployed: { select: "border-emerald-300 bg-emerald-50 text-emerald-700", option: "bg-emerald-50 text-emerald-700" },
  closed: { select: "border-emerald-300 bg-emerald-50 text-emerald-700", option: "bg-emerald-50 text-emerald-700" },
  contacted: { select: "border-orange-300 bg-orange-50 text-orange-700", option: "bg-orange-50 text-orange-700" },
  "in progress": { select: "border-violet-300 bg-violet-50 text-violet-700", option: "bg-violet-50 text-violet-700" },
  "in-progress": { select: "border-violet-300 bg-violet-50 text-violet-700", option: "bg-violet-50 text-violet-700" },
  planning: { select: "border-violet-300 bg-violet-50 text-violet-700", option: "bg-violet-50 text-violet-700" },
  "cancelled / on hold": { select: "border-slate-300 bg-slate-100 text-slate-700", option: "bg-slate-100 text-slate-700" },
  draft: { select: "border-slate-300 bg-slate-100 text-slate-700", option: "bg-slate-100 text-slate-700" },
  inactive: { select: "border-slate-300 bg-slate-100 text-slate-700", option: "bg-slate-100 text-slate-700" },
};

const statusDotStyles: Record<string, string> = {
  new: "bg-blue-500",
  active: "bg-emerald-500",
  published: "bg-emerald-500",
  completed: "bg-emerald-500",
  deployed: "bg-emerald-500",
  closed: "bg-emerald-500",
  contacted: "bg-orange-500",
  "in progress": "bg-violet-500",
  "in-progress": "bg-violet-500",
  planning: "bg-violet-500",
  "cancelled / on hold": "bg-slate-400",
  draft: "bg-slate-400",
  inactive: "bg-slate-400",
};

export interface StatusOption {
  value: string;
  label?: string;
}

export function StatusSelect({
  options,
  value,
  className,
  disabled,
  id,
  onChange,
}: Omit<SelectHTMLAttributes<HTMLSelectElement>, "children"> & {
  options: StatusOption[];
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const normalizedValue = String(value ?? "").toLowerCase();
  const styles = statusStyles[normalizedValue] ?? {
    select: "border-slate-300 bg-white text-slate-900",
    option: "bg-white text-slate-900",
  };
  const selected = options.find((option) => option.value === value);

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeWithEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", closeWithEscape);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", closeWithEscape);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative min-w-40 ${className ?? ""}`}>
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className={`flex h-11 w-40 items-center gap-3 rounded-lg border px-3 text-left text-sm font-medium outline-none focus:ring-2 focus:ring-red-100 ${styles.select}`}
      >
        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${statusDotStyles[normalizedValue] ?? "bg-slate-400"}`} />
        <span className="min-w-0 flex-1 overflow-hidden whitespace-nowrap">{selected?.label ?? selected?.value}</span>
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}>
          <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div role="listbox" className="absolute left-0 top-[calc(100%+6px)] z-50 w-40 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
          {options.map((option) => {
            const optionNormalized = option.value.toLowerCase();
            const selectedOption = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={selectedOption}
                onClick={() => {
                  onChange?.({ target: { value: option.value } } as ChangeEvent<HTMLSelectElement>);
                  setOpen(false);
                }}
                className={`flex h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm ${selectedOption ? "bg-violet-50 text-violet-800" : "text-slate-700 hover:bg-slate-50"}`}
              >
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${statusDotStyles[optionNormalized] ?? "bg-slate-400"}`} />
                <span className="min-w-0 flex-1 whitespace-nowrap">{option.label ?? option.value}</span>
                {selectedOption ? <span className="text-violet-600">✓</span> : null}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function FormField({
  label,
  error,
  hint,
  required,
  children,
  htmlFor,
}: {
  label: ReactNode;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  htmlFor?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-slate-700">
        {label}{required && <span className="ml-1 text-red-600">*</span>}
      </label>
      {children}
      {error ? <p className="text-xs font-medium text-red-600">{error}</p> : hint ? <p className="text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`h-10 w-full rounded-lg border border-red-300 bg-white px-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-red-500 focus:ring-2 focus:ring-red-100 ${props.className ?? ""}`} />;
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`min-h-28 w-full rounded-lg border border-red-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-red-500 focus:ring-2 focus:ring-red-100 ${props.className ?? ""}`} />;
}

export function SelectInput(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`h-10 w-full rounded-lg border border-red-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 ${props.className ?? ""}`} />;
}

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDate(value: string) {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function displayDate(value: string) {
  if (!value) return "dd-mm-yyyy";
  const [year, month, day] = value.split("-");
  return `${day}-${month}-${year}`;
}

export function DateRangePicker({
  from,
  to,
  onApply,
}: {
  from: string;
  to: string;
  onApply: (range: { from: string; to: string }) => void;
}) {
  const triggerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [draftFrom, setDraftFrom] = useState(from);
  const [draftTo, setDraftTo] = useState(to);
  const [month, setMonth] = useState(() => parseDate(from) ?? new Date());
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (!open) return;
    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      setPosition({
        top: rect.bottom + 8,
        left: Math.max(8, Math.min(rect.left, window.innerWidth - 336)),
      });
    };
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!triggerRef.current?.contains(target) && !(target as HTMLElement).closest("[data-date-range-popover]")) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const openPicker = () => {
    setDraftFrom(from);
    setDraftTo(to);
    setMonth(parseDate(from) ?? new Date());
    setOpen(true);
  };

  const selectDay = (value: string) => {
    if (!draftFrom || draftTo) {
      setDraftFrom(value);
      setDraftTo("");
    } else if (value < draftFrom) {
      setDraftFrom(value);
      setDraftTo("");
    } else {
      setDraftTo(value);
    }
  };

  const start = new Date(month.getFullYear(), month.getMonth(), 1);
  const startOffset = (start.getDay() + 6) % 7;
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const leadingDays = new Date(month.getFullYear(), month.getMonth(), 0).getDate();
  const cells = Array.from({ length: 42 }, (_, index) => {
    const day = index - startOffset + 1;
    if (day < 1) return { key: `prev-${index}`, value: "", label: leadingDays + day };
    if (day > daysInMonth) return { key: `next-${index}`, value: "", label: day - daysInMonth };
    const date = new Date(month.getFullYear(), month.getMonth(), day);
    return { key: dateKey(date), value: dateKey(date), label: day };
  });

  return (
    <div ref={triggerRef} className="flex items-center gap-2 whitespace-nowrap">
      <span className="text-sm font-medium text-slate-600">From</span>
      <button type="button" onClick={openPicker} className="flex h-10 items-center gap-2 rounded-lg border border-red-300 bg-white px-3 text-sm text-slate-700 outline-none hover:bg-red-50 focus:ring-2 focus:ring-red-100">
        <span>{displayDate(from)}</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4 text-slate-500">
          <rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M16 3v4M8 3v4M3 10h18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
      <span className="text-sm text-slate-600">To</span>
      <button type="button" onClick={openPicker} className="flex h-10 items-center gap-2 rounded-lg border border-red-300 bg-white px-3 text-sm text-slate-700 outline-none hover:bg-red-50 focus:ring-2 focus:ring-red-100">
        <span>{displayDate(to)}</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4 text-slate-500">
          <rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M16 3v4M8 3v4M3 10h18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
      {open && typeof document !== "undefined" && createPortal(
        <div data-date-range-popover style={{ top: position.top, left: position.left }} className="fixed z-[100] w-80 rounded-xl border border-slate-200 bg-white p-4 shadow-2xl">
          <div className="mb-3 flex items-center justify-between">
            <strong className="text-sm text-slate-800">{month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</strong>
            <div className="flex gap-2">
              <button type="button" aria-label="Previous month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} className="grid h-8 w-8 place-items-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50">‹</button>
              <button type="button" aria-label="Next month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} className="grid h-8 w-8 place-items-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50">›</button>
            </div>
          </div>
          <div className="grid grid-cols-7 text-center text-xs font-medium text-slate-500">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => <span key={day} className="py-2">{day}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-y-1 text-center text-sm">
            {cells.map((cell) => {
              const selected = cell.value && (cell.value === draftFrom || cell.value === draftTo);
              const inRange = cell.value && draftFrom && draftTo && cell.value > draftFrom && cell.value < draftTo;
              return (
                <button
                  key={cell.key}
                  type="button"
                  disabled={!cell.value}
                  onClick={() => cell.value && selectDay(cell.value)}
                  className={`mx-auto grid h-9 w-9 place-items-center rounded-full ${selected ? "bg-red-600 text-white" : inRange ? "bg-red-50 text-red-700" : cell.value ? "text-slate-700 hover:bg-red-50" : "text-slate-300"}`}
                >
                  {cell.label}
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex justify-end gap-2 border-t border-slate-200 pt-3">
            <button type="button" onClick={() => { setDraftFrom(""); setDraftTo(""); onApply({ from: "", to: "" }); setOpen(false); }} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-600">Clear</button>
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-600">Cancel</button>
            <button type="button" onClick={() => { onApply({ from: draftFrom, to: draftTo }); setOpen(false); }} className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white">Apply</button>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}

export function SlugInput({
  title,
  value,
  onChange,
}: {
  title: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const manuallyChanged = useRef(false);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!manuallyChanged.current) onChangeRef.current(slugify(title));
  }, [title]);
  return (
    <TextInput
      id="slug"
      value={value}
      onChange={(event) => {
        manuallyChanged.current = true;
        onChange(slugify(event.target.value));
      }}
      placeholder="generated-from-title"
    />
  );
}

export function TagInput({
  value,
  onChange,
  placeholder,
}: {
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
}) {
  const add = (raw: string) => {
    const tags = raw.split(",").map((tag) => tag.trim()).filter(Boolean);
    onChange(Array.from(new Set([...value, ...tags])));
  };
  return (
    <div className="min-h-10 rounded-lg border border-slate-300 p-2">
      <div className="flex flex-wrap gap-2">
        {value.map((tag) => (
          <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
            {tag}
            <button type="button" aria-label={`Remove ${tag}`} onClick={() => onChange(value.filter((item) => item !== tag))} className="text-red-500">×</button>
          </span>
        ))}
        <input
          className="min-w-32 flex-1 px-1 text-sm outline-none"
          placeholder={placeholder ?? "Type and press Enter"}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === ",") {
              event.preventDefault();
              add(event.currentTarget.value);
              event.currentTarget.value = "";
            }
          }}
        />
      </div>
    </div>
  );
}
