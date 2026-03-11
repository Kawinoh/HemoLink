"use client";

import { FormEvent, useEffect, useState } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";

const initialForm = {
  name: "",
  address: "",
  contactInfo: "",
  status: "ACTIVE"
};

export default function AdminLocationsPage() {
  const [locations, setLocations] = useState<any[]>([]);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState<string | null>(null);

  const load = async () => {
    const response = await api.locations.list();
    setLocations(response as any[]);
  };

  useEffect(() => {
    void load();
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);
    try {
      await api.locations.create(form);
      setForm(initialForm);
      setMessage("Location created.");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not create location");
    }
  };

  return (
    <RoleGuard allowed={["ADMIN"]}>
      <Card title="Location Management" subtitle="Branches and storage centers">
        <form className="grid gap-3 md:grid-cols-4" onSubmit={submit}>
          <input
            className="rounded-xl border border-slate-300 px-4 py-2.5"
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="Location name"
            required
          />
          <input
            className="rounded-xl border border-slate-300 px-4 py-2.5"
            value={form.address}
            onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
            placeholder="Address"
            required
          />
          <input
            className="rounded-xl border border-slate-300 px-4 py-2.5"
            value={form.contactInfo}
            onChange={(e) => setForm((prev) => ({ ...prev, contactInfo: e.target.value }))}
            placeholder="Contact info"
          />
          <Button type="submit">Add Location</Button>
        </form>
        {message ? (
          <p className="mt-3 rounded-xl bg-slate-100 px-3 py-2 text-sm text-slate-700">
            {message}
          </p>
        ) : null}
      </Card>

      <Card title="Registered Locations" subtitle="Active and inactive branch list">
        <div className="space-y-2">
          {locations.map((location) => (
            <div
              key={location.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3"
            >
              <div>
                <p className="font-semibold text-slate-900">{location.name}</p>
                <p className="text-sm text-slate-600">{location.address}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone={location.status === "ACTIVE" ? "success" : "warning"}>
                  {location.status}
                </Badge>
                <span className="text-sm text-slate-600">#{location.id}</span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </RoleGuard>
  );
}
