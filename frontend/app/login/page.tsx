"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { getRoleHome, saveSession } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registered = searchParams.get("registered") === "1";
  const emailFromQuery = searchParams.get("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!emailFromQuery) return;
    setEmail((prev) => (prev ? prev : emailFromQuery));
  }, [emailFromQuery]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const session = await api.auth.login({ email, password });
      saveSession(session);
      router.replace(getRoleHome(session.user.role));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-lg px-4 pb-16 pt-12 sm:px-6 lg:px-8">
      <form
        onSubmit={onSubmit}
        className="w-full rounded-3xl border border-white/30 bg-white/85 p-8 shadow-glass backdrop-blur-xl"
      >
        <h1 className="text-3xl font-black text-slate-900">Welcome Back</h1>
        <p className="mt-2 text-sm text-slate-600">
          Sign in to access your HemoLink workspace.
        </p>

        {registered ? (
          <p className="mt-4 rounded-xl bg-emerald-100 px-3 py-2 text-sm text-emerald-700">
            Registration successful. Please sign in to continue.
          </p>
        ) : null}

        <div className="mt-6 space-y-4">
          <label className="block space-y-2">
            <span className="text-sm font-semibold text-slate-700">Email</span>
            <input
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900 outline-none ring-crimson/30 transition focus:ring-4"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-semibold text-slate-700">Password</span>
            <PasswordInput
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900 outline-none ring-crimson/30 transition focus:ring-4"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              autoComplete="current-password"
              required
            />
          </label>
        </div>

        {error ? (
          <p className="mt-4 rounded-xl bg-red-100 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        ) : null}

        <Button className="mt-6 w-full" type="submit" disabled={loading}>
          {loading ? "Signing in..." : "Sign In"}
        </Button>

        <p className="mt-4 text-center text-sm text-slate-600">
          Need an account?{" "}
          <Link href="/register" className="font-semibold text-crimson hover:underline">
            Register
          </Link>
        </p>
      </form>
    </div>
  );
}
