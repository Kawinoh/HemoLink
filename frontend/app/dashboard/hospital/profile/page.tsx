"use client";

import { FormEvent, useEffect, useState } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/api";

export default function HospitalProfilePage() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: ""
  });

  useEffect(() => {
    setLoading(true);
    void api.hospitals
      .myProfile()
      .then((profile: any) => {
        setForm({
          name: profile.name ?? "",
          email: profile.email ?? "",
          phone: profile.phone ?? "",
          address: profile.address ?? ""
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await api.hospitals.updateMyProfile(form);
      setMessage("Hospital profile updated.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <RoleGuard allowed={["HOSPITAL"]}>
      <Card title="Hospital Profile" subtitle="Keep facility information up to date">
        {loading ? (
          <p className="text-sm text-slate-600">Loading profile...</p>
        ) : (
          <form className="grid gap-4 md:grid-cols-2" onSubmit={submit}>
            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-700">Facility Name</span>
              <input
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              />
            </label>

            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-700">Email</span>
              <input
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5"
                value={form.email}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
              />
            </label>

            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-700">Phone</span>
              <input
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5"
                value={form.phone}
                onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
              />
            </label>

            <label className="space-y-2 md:col-span-2">
              <span className="text-sm font-semibold text-slate-700">Address</span>
              <input
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5"
                value={form.address}
                onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
              />
            </label>

            {message ? (
              <p className="md:col-span-2 rounded-xl bg-slate-100 px-3 py-2 text-sm text-slate-700">
                {message}
              </p>
            ) : null}

            <div className="md:col-span-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        )}
      </Card>
    </RoleGuard>
  );
}
