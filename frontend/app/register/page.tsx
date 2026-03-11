"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { clearSession } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Role } from "@/lib/types";
import { PasswordInput } from "@/components/ui/password-input";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("DONOR");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await api.auth.register({
        fullName,
        email,
        phone,
        password,
        role
      });

      clearSession();
      router.replace(`/login?registered=1&email=${encodeURIComponent(email)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-2xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
      <form
        onSubmit={onSubmit}
        className="w-full rounded-3xl border border-white/30 bg-white/85 p-8 shadow-glass backdrop-blur-xl"
      >
        <h1 className="text-3xl font-black text-slate-900">Create Your HemoLink Account</h1>
        <p className="mt-2 text-sm text-slate-600">
          Register as a donor or hospital user. Admins are provisioned separately.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="space-y-2 sm:col-span-2">
            <span className="text-sm font-semibold text-slate-700">Full Name</span>
            <input
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900 outline-none ring-crimson/30 transition focus:ring-4"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-semibold text-slate-700">Email</span>
            <input
              type="email"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900 outline-none ring-crimson/30 transition focus:ring-4"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-semibold text-slate-700">Phone</span>
            <input
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900 outline-none ring-crimson/30 transition focus:ring-4"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-semibold text-slate-700">Password</span>
            <PasswordInput
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900 outline-none ring-crimson/30 transition focus:ring-4"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
              minLength={8}
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-semibold text-slate-700">Role</span>
            <select
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900 outline-none ring-crimson/30 transition focus:ring-4"
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
            >
              <option value="DONOR">Donor</option>
              <option value="HOSPITAL">Hospital / Facility</option>
            </select>
          </label>
        </div>

        {error ? (
          <p className="mt-4 rounded-xl bg-red-100 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        ) : null}

        <Button className="mt-6 w-full" type="submit" disabled={loading}>
          {loading ? "Creating account..." : "Create Account"}
        </Button>

        <p className="mt-4 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-crimson hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
