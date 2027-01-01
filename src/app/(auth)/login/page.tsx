"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authService, saveSession } from "@/services/auth.service";
import { ApiError } from "@/lib/api";
import { useToast } from "@/components/common/Toast";
import { authFormSchema, firstValidationMessage } from "@/lib/validation";

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const notify = useToast();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  useEffect(() => {
    const notice = sessionStorage.getItem("urlwebwala_auth_notice");
    if (notice) {
      notify(notice, "error");
      sessionStorage.removeItem("urlwebwala_auth_notice");
    }
  }, [notify]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    const parsed = authFormSchema.safeParse({ ...form, requireName: mode === "signup" });
    if (!parsed.success) {
      setError(firstValidationMessage(parsed.error));
      return;
    }
    setLoading(true);
    try {
      const response =
        mode === "login"
          ? await authService.login({ email: form.email, password: form.password })
          : await authService.signup(form);
      saveSession(response);
      notify(mode === "login" ? "Signed in successfully" : "Account created successfully", "success");
      const returnUrl = searchParams.get("returnUrl");
      router.replace(returnUrl && returnUrl.startsWith("/") ? returnUrl : "/admin");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Unable to authenticate.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen grid-cols-1 bg-white lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-[#d40018] px-10 py-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -left-28 -top-28 h-80 w-80 rounded-full border border-white/10" />
        <div className="absolute -bottom-40 right-[-100px] h-96 w-96 rounded-full border border-white/10" />
        <div className="relative w-fit rounded-lg bg-white px-5 py-3 shadow-[0_8px_24px_rgba(80,0,10,0.12)]">
          <img src="/image/logo.webp" alt="URLWEBWALA" className="h-10 w-auto max-w-[220px] object-contain" />
        </div>
        <div className="relative max-w-md">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-white/75">Admin Portal</p>
          <h1 className="mt-4 text-5xl font-bold leading-[1.12]">Manage your digital presence.</h1>
        </div>
        <p className="relative text-sm font-medium text-white/75">© 2026 URLWEBWALA</p>
      </section>
      <section className="grid min-h-screen place-items-center px-5 py-10 sm:px-10">
        <form onSubmit={submit} className="w-full max-w-md" noValidate>
          <div className="mb-9 text-center lg:text-left">
            <img src="/image/logo.webp" alt="URLWEBWALA" className="mx-auto mb-7 h-12 w-auto rounded-lg object-contain lg:hidden" />
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">{mode === "login" ? "Welcome back" : "Create account"}</h2>
            <p className="mt-2 text-sm text-slate-500">{mode === "login" ? "Sign in to manage URLWEBWALA" : "Set up an administrator account"}</p>
          </div>
          {error && <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-sm font-medium text-red-700">{error}</div>}
          {mode === "signup" && (
            <div className="mb-5">
              <label htmlFor="name" className="mb-2 block text-sm font-semibold text-slate-700">Full name</label>
              <input id="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="h-12 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm outline-none transition focus:border-[#d40018] focus:ring-4 focus:ring-red-100" />
            </div>
          )}
          <div className="mb-5">
            <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-700">Email address</label>
            <input id="email" type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="Enter your email" className="h-12 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#d40018] focus:ring-4 focus:ring-red-100" />
          </div>
          <div className="mb-7">
            <label htmlFor="password" className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
            <div className="relative">
              <input id="password" type={showPassword ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Enter your password" className="h-12 w-full rounded-lg border border-slate-300 bg-white px-3.5 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#d40018] focus:ring-4 focus:ring-red-100" />
              <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-2.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-md text-slate-400 transition hover:bg-red-50 hover:text-[#d40018]">
                {showPassword ? (
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3l18 18M10.7 10.7a2 2 0 0 0 2.6 2.6M9.9 4.2A11.2 11.2 0 0 1 12 4c5.5 0 9 6 9 8a10.4 10.4 0 0 1-2.1 3.5M6.6 6.6C4.3 8.2 3 10.7 3 12c0 2 3.5 8 9 8a9.4 9.4 0 0 0 3-.5" /></svg>
                ) : (
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12c0-2 3.5-8 9-8s9 6 9 8-3.5 8-9 8-9-6-9-8Z" /><circle cx="12" cy="12" r="3" /></svg>
                )}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading} className="h-12 w-full rounded-lg bg-[#d40018] text-sm font-bold text-white shadow-[0_8px_20px_rgba(212,0,24,0.16)] transition hover:-translate-y-0.5 hover:bg-[#bd0016] hover:shadow-[0_10px_24px_rgba(212,0,24,0.22)] disabled:translate-y-0 disabled:opacity-60">{loading ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}</button>
          <p className="mt-6 text-center text-sm text-slate-500">
            {mode === "login" ? "Need an account?" : "Already have an account?"}{" "}
            <button type="button" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); }} className="font-semibold text-red-600 hover:text-red-700">{mode === "login" ? "Sign up" : "Sign in"}</button>
          </p>
        </form>
      </section>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="grid min-h-screen place-items-center bg-white"><div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-red-600" /></main>}>
      <LoginPageContent />
    </Suspense>
  );
}
