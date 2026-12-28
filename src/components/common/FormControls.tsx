"use client";

import { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes, useEffect, useRef } from "react";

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
  return <input {...props} className={`h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-red-500 focus:ring-2 focus:ring-red-100 ${props.className ?? ""}`} />;
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`min-h-28 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-red-500 focus:ring-2 focus:ring-red-100 ${props.className ?? ""}`} />;
}

export function SelectInput(props: InputHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 ${props.className ?? ""}`} />;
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
