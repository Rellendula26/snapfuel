"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { supabaseConfigErrorMessage } from "@/lib/supabase/config";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/dashboard";
  const configError = supabaseConfigErrorMessage();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const configErr = supabaseConfigErrorMessage();
    if (configErr) {
      setError(configErr);
      setLoading(false);
      return;
    }

    let supabase;
    try {
      supabase = createClient();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Supabase not configured");
      setLoading(false);
      return;
    }

    try {
      if (isSignUp) {
        const { error: signUpError } = await supabase.auth.signUp({ email, password });
        if (signUpError) {
          setError(signUpError.message);
          return;
        }
        setMessage(
          "Check your email to confirm your account, or sign in if confirmation is disabled."
        );
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (signInError) {
        setError(signInError.message);
        return;
      }

      router.push(redirect);
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Request failed";
      setError(
        msg === "Failed to fetch"
          ? "Cannot reach Supabase. Check .env.local URL/key, restart npm run dev, and ensure your Supabase project is not paused (Dashboard → Project Settings)."
          : msg
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-3 text-zinc-100 outline-none focus:border-emerald-500";

  return (
    <>
      <h1 className="text-2xl font-bold">
        {isSignUp ? "Create account" : "Welcome back"}
      </h1>
      <p className="mt-2 text-zinc-500">
        {isSignUp ? "Start logging meals in seconds" : "Sign in to your dashboard"}
      </p>

      {configError && (
        <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-200">
          {configError}
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <label className="block">
          <span className="text-xs font-medium uppercase text-zinc-500">Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            required
            autoComplete="email"
          />
        </label>
        <label className="block">
          <span className="text-xs font-medium uppercase text-zinc-500">Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
            required
            minLength={6}
            autoComplete={isSignUp ? "new-password" : "current-password"}
          />
        </label>

        {error && <p className="text-sm text-red-400">{error}</p>}
        {message && <p className="text-sm text-emerald-400">{message}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-emerald-500 py-3 font-semibold text-zinc-950 disabled:opacity-50"
        >
          {loading ? "…" : isSignUp ? "Sign up" : "Sign in"}
        </button>
      </form>

      <button
        type="button"
        onClick={() => {
          setIsSignUp(!isSignUp);
          setError(null);
          setMessage(null);
        }}
        className="mt-4 w-full text-center text-sm text-zinc-500 hover:text-zinc-300"
      >
        {isSignUp ? "Already have an account? Sign in" : "New here? Create an account"}
      </button>
    </>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-full flex-col bg-zinc-950 text-zinc-100">
      <header className="px-4 py-6">
        <Link href="/" className="text-xl font-bold text-emerald-400">
          SnapFuel
        </Link>
      </header>

      <main className="mx-auto w-full max-w-sm flex-1 px-4 pb-12">
        <Suspense
          fallback={<p className="text-zinc-500">Loading…</p>}
        >
          <LoginForm />
        </Suspense>
      </main>
    </div>
  );
}
