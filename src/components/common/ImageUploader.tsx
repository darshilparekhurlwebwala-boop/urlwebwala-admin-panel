"use client";

import { ChangeEvent, DragEvent, useEffect, useRef, useState } from "react";

export interface ImageUploaderProps {
  value?: string;
  onChange: (value: string) => void;
  label?: string;
  multiple?: boolean;
  filesValue?: File[];
  onFilesChange?: (files: File[]) => void;
}

export function ImageUploader({
  value = "",
  onChange,
  label = "Image",
  multiple = false,
  filesValue,
  onFilesChange,
}: ImageUploaderProps) {
  const [mode, setMode] = useState<"upload" | "url">(value ? "url" : "upload");
  const [previews, setPreviews] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const selectedFiles = filesValue ?? [];

  useEffect(() => {
    if (!filesValue?.length) {
      setPreviews((current) => current.length ? [] : current);
      return;
    }
    const urls = filesValue.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [filesValue]);

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const selected = Array.from(files).filter((file) => file.type.startsWith("image/"));
    if (!selected.length) return;
    onFilesChange?.(multiple ? [...selectedFiles, ...selected] : selected.slice(0, 1));
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    addFiles(event.dataTransfer.files);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-700">{label}</span>
        <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1">
          {(["upload", "url"] as const).map((item) => (
            <button key={item} type="button" onClick={() => setMode(item)} className={`rounded-md px-2.5 py-1 text-xs font-semibold ${mode === item ? "bg-white text-red-600 shadow-sm" : "text-slate-500"}`}>
              {item === "upload" ? "Upload file" : "Image URL"}
            </button>
          ))}
        </div>
      </div>
      {mode === "upload" ? (
        <div onDragOver={(event) => event.preventDefault()} onDrop={onDrop} onClick={() => inputRef.current?.click()} className="grid min-h-36 cursor-pointer place-items-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-center hover:border-red-300">
          <input ref={inputRef} type="file" accept="image/*" multiple={multiple} className="hidden" onChange={(event: ChangeEvent<HTMLInputElement>) => addFiles(event.target.files)} />
          {previews.length ? (
            <div className="flex max-w-full flex-wrap justify-center gap-2">
              {previews.map((preview, index) => <img key={preview} src={preview} alt="" className="h-24 w-24 rounded-lg object-cover" />)}
            </div>
          ) : (
            <div>
              <p className="text-sm font-semibold text-slate-700">Drop {multiple ? "images" : "an image"} here</p>
              <p className="mt-1 text-xs text-slate-500">or click to browse</p>
            </div>
          )}
        </div>
      ) : (
        <div className="flex gap-2">
          <input value={value} onChange={(event) => onChange(event.target.value)} placeholder="https://example.com/image.jpg" className="h-10 min-w-0 flex-1 rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-red-500" />
          {value && <img src={value} alt="" className="h-10 w-10 rounded-lg border border-slate-200 object-cover" />}
        </div>
      )}
      {(value || previews.length > 0) && (
        <button type="button" onClick={() => { onChange(""); onFilesChange?.([]); }} className="text-xs font-semibold text-red-600 hover:text-red-700">Clear / remove</button>
      )}
    </div>
  );
}
