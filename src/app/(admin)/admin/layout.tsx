import type { ReactNode } from "react";
import { Suspense } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";

export default function Layout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center bg-slate-100"><div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-red-600" /></div>}>
      <AdminLayout>{children}</AdminLayout>
    </Suspense>
  );
}
