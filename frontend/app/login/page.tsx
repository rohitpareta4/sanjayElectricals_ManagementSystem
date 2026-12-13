
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setError(
          error.message === "Invalid login credentials"
            ? "Incorrect email or password. Please try again."
            : error.message
        );
        return;
      }

      router.replace("/");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080F20] p-4 sm:p-8">

      {/* BACKGROUND GLOW */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-20 h-96 w-96 rounded-full bg-amber-500/10 blur-[120px]" />

      {/* MAIN CONTAINER */}
      <div className="relative grid w-full max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-[#101B31] shadow-2xl lg:grid-cols-2">

        {/* LEFT BRANDING SECTION */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#172D50] via-[#122443] to-[#0C172C] p-12 lg:flex">

          {/* Decorative circles */}
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-blue-300/10" />
          <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full border border-blue-300/10" />
          <div className="absolute -bottom-32 -left-24 h-80 w-80 rounded-full border border-amber-400/10" />

          <div className="relative z-10">
            {/* LOGO */}
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400 text-2xl font-black text-slate-950 shadow-lg shadow-amber-500/20">
                S
              </div>

              <div>
                <h1 className="text-xl font-bold tracking-wide text-white">
                  SANJAY <span className="text-amber-400">ELECTRICALS</span>
                </h1>
                <p className="text-[10px] tracking-[3px] text-blue-200/60">
                  SMART SHOP MANAGEMENT
                </p>
              </div>
            </div>

            {/* MAIN HEADING */}
            <div className="mt-24">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/10 px-4 py-2">
                <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
                <span className="text-xs font-semibold tracking-wider text-amber-300">
                  YOUR BUSINESS, ORGANIZED
                </span>
              </div>

              <h2 className="max-w-md text-5xl font-bold leading-tight text-white">
                Manage Your Shop.
                <span className="mt-2 block text-amber-400">
                  Smarter Every Day.
                </span>
              </h2>

              <p className="mt-6 max-w-sm text-base leading-7 text-blue-100/60">
                One simple place to manage your inventory, track stock and keep
                your electrical business running smoothly.
              </p>
            </div>

            {/* FEATURE CARDS */}
            <div className="mt-14 grid grid-cols-2 gap-4">

              <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-400/15 text-xl">
                  📦
                </div>
                <h3 className="font-semibold text-white">Inventory</h3>
                <p className="mt-1 text-xs leading-5 text-blue-100/50">
                  Manage your products and stock.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/15 text-xl">
                  📊
                </div>
                <h3 className="font-semibold text-white">Dashboard</h3>
                <p className="mt-1 text-xs leading-5 text-blue-100/50">
                  Keep track of your business.
                </p>
              </div>

            </div>
          </div>

          <div className="relative z-10 mt-12 flex items-center justify-between border-t border-white/10 pt-6">
            <p className="text-xs text-blue-100/40">
              Built for Sanjay Electricals
            </p>
            <p className="text-xs text-blue-100/40">
              Secure Business Access
            </p>
          </div>
        </section>

        {/* RIGHT LOGIN SECTION */}
        <section className="flex items-center justify-center bg-[#101B31] px-6 py-12 sm:px-12 lg:px-14">

          <div className="w-full max-w-md">

            {/* MOBILE LOGO */}
            <div className="mb-12 flex items-center gap-3 lg:hidden">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400 text-xl font-black text-slate-950">
                S
              </div>

              <div>
                <h1 className="text-lg font-bold text-white">
                  SANJAY <span className="text-amber-400">ELECTRICALS</span>
                </h1>
                <p className="text-[9px] tracking-[2px] text-slate-400">
                  SHOP MANAGEMENT SYSTEM
                </p>
              </div>
            </div>

            {/* LOGIN HEADING */}
            <div className="mb-9">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/20 bg-amber-400/10 text-2xl">
                🔐
              </div>

              <h2 className="text-3xl font-bold text-white">
                Welcome Back!
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                Sign in to access your shop dashboard and manage your inventory.
              </p>
            </div>

            {/* LOGIN FORM */}
            <form onSubmit={handleLogin} className="space-y-5">

              {/* EMAIL */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Email Address
                </label>

                <div className="group relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-500">
                    ✉
                  </span>

                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full rounded-xl border border-white/10 bg-[#0B1426] py-4 pl-12 pr-4 text-sm text-white outline-none transition-all placeholder:text-slate-600 focus:border-amber-400/70 focus:ring-4 focus:ring-amber-400/10"
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-300">
                    Password
                  </label>
                </div>

                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-500">
                    🔑
                  </span>

                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-white/10 bg-[#0B1426] py-4 pl-12 pr-14 text-sm text-white outline-none transition-all placeholder:text-slate-600 focus:border-amber-400/70 focus:ring-4 focus:ring-amber-400/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 transition hover:text-amber-400"
                  >
                    {showPassword ? "HIDE" : "SHOW"}
                  </button>
                </div>
              </div>

              {/* ERROR MESSAGE */}
              {error && (
                <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4">
                  <span className="text-lg">⚠️</span>
                  <p className="text-sm leading-5 text-red-300">
                    {error}
                  </p>
                </div>
              )}

              {/* LOGIN BUTTON */}
              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 py-4 font-bold text-slate-950 shadow-lg shadow-amber-500/10 transition-all hover:-translate-y-0.5 hover:from-amber-300 hover:to-orange-300 hover:shadow-xl hover:shadow-amber-500/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-950/30 border-t-slate-950" />
                    Signing In...
                  </>
                ) : (
                  <>
                    Sign In to Dashboard
                    <span className="text-xl transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </>
                )}
              </button>

            </form>

            {/* SECURITY NOTE */}
            <div className="mt-8 flex items-center justify-center gap-2 text-center">
              <span className="text-green-400">●</span>
              <p className="text-xs text-slate-500">
                Secure login powered by Supabase Authentication
              </p>
            </div>

            {/* FOOTER */}
            <div className="mt-12 border-t border-white/10 pt-6 text-center">
              <p className="text-xs text-slate-500">
                © 2026 Sanjay Electricals
              </p>
              <p className="mt-2 text-[11px] text-slate-600">
                All rights reserved.
              </p>
            </div>

          </div>
        </section>
      </div>
    </main>
  );
}
