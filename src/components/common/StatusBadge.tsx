export interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const normalized = status.toLowerCase();
  const styles: Record<string, string> = {
    published: "bg-emerald-50 text-emerald-700 border-emerald-200",
    active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    new: "bg-blue-50 text-blue-700 border-blue-200",
    draft: "bg-slate-100 text-slate-600 border-slate-200",
    inactive: "bg-slate-100 text-slate-600 border-slate-200",
    contacted: "bg-orange-50 text-orange-700 border-orange-200",
    "in progress": "bg-violet-50 text-violet-700 border-violet-200",
    closed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    "cancelled / on hold": "bg-slate-100 text-slate-600 border-slate-200",
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${styles[normalized] ?? "bg-slate-100 text-slate-700 border-slate-200"}`}>
      {status}
    </span>
  );
}
