"use client";

import { FormEvent, useEffect, useState } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/api";

export default function DonorProfilePage() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [form, setForm] = useState({
    address: "",
    gender: "",
    healthStatus: "",
    bloodGroup: "O",
    rhFactor: "POSITIVE"
  });

  useEffect(() => {
    setLoading(true);
    void api.donors
      .myProfile()
      .then((profile: any) => {
        setForm({
          address: profile.address ?? "",
          gender: profile.gender ?? "",
          healthStatus: profile.healthStatus ?? "",
          bloodGroup: profile.bloodGroup ?? "O",
          rhFactor: profile.rhFactor ?? "POSITIVE"
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await api.donors.updateMyProfile(form);
      setMessage("Profile updated successfully.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <RoleGuard allowed={["DONOR"]}>
      <Card title="Donor Profile" subtitle="Manage your donor bio and health status">
        {loading ? (
          <p className="text-sm text-slate-600">Loading profile...</p>
        ) : (
          <form className="grid gap-4 md:grid-cols-2" onSubmit={submit}>
            <label className="space-y-2 md:col-span-2">
              <span className="text-sm font-semibold text-slate-700">Address</span>
              <input
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5"
                value={form.address}
                onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
              />
            </label>

            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-700">Gender</span>
              <input
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5"
                value={form.gender}
                onChange={(e) => setForm((prev) => ({ ...prev, gender: e.target.value }))}
              />
            </label>

            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-700">Health Status</span>
              <input
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5"
                value={form.healthStatus}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, healthStatus: e.target.value }))
                }
              />
            </label>

            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-700">Blood Group</span>
              <select
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5"
                value={form.bloodGroup}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, bloodGroup: e.target.value }))
                }
              >
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="AB">AB</option>
                <option value="O">O</option>
              </select>
            </label>

            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-700">Rh Factor</span>
              <select
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5"
                value={form.rhFactor}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, rhFactor: e.target.value }))
                }
              >
                <option value="POSITIVE">Positive</option>
                <option value="NEGATIVE">Negative</option>
              </select>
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
