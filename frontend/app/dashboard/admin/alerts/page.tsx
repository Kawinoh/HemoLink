"use client";

import { FormEvent, useEffect, useState } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";

const formDefaults = {
  title: "",
  message: "",
  bloodGroup: "O",
  priority: "HIGH",
  locationId: 1
};

export default function AdminAlertsPage() {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [form, setForm] = useState(formDefaults);
  const [status, setStatus] = useState<string | null>(null);

  const load = async () => {
    const response = await api.alerts.list();
    setAlerts(response as any[]);
  };

  useEffect(() => {
    void load();
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus(null);
    try {
      await api.alerts.create(form);
      setForm(formDefaults);
      setStatus("Alert created successfully.");
      await load();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Failed to create alert");
    }
  };

  return (
    <RoleGuard allowed={["ADMIN"]}>
      <Card title="Alert Management" subtitle="Create and monitor emergency alerts">
        <form className="grid gap-3 md:grid-cols-4" onSubmit={submit}>
          <input
            className="md:col-span-2 rounded-xl border border-slate-300 px-4 py-2.5"
            placeholder="Alert title"
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            required
          />
          <select
            className="rounded-xl border border-slate-300 px-4 py-2.5"
            value={form.bloodGroup}
            onChange={(e) => setForm((prev) => ({ ...prev, bloodGroup: e.target.value }))}
          >
            <option value="A">A</option>
            <option value="B">B</option>
            <option value="AB">AB</option>
            <option value="O">O</option>
          </select>
          <select
            className="rounded-xl border border-slate-300 px-4 py-2.5"
            value={form.priority}
            onChange={(e) => setForm((prev) => ({ ...prev, priority: e.target.value }))}
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
          </select>
          <textarea
            className="md:col-span-3 rounded-xl border border-slate-300 px-4 py-2.5"
            placeholder="Alert message"
            value={form.message}
            onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
            required
          />
          <input
            type="number"
            className="rounded-xl border border-slate-300 px-4 py-2.5"
            value={form.locationId}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, locationId: Number(e.target.value) }))
            }
          />
          <Button type="submit">Create Alert</Button>
        </form>
        {status ? (
          <p className="mt-3 rounded-xl bg-slate-100 px-3 py-2 text-sm text-slate-700">
            {status}
          </p>
        ) : null}
      </Card>

      <Card title="Alerts Feed" subtitle="All active and historical alerts">
        <div className="space-y-3">
          {alerts.map((alert) => (
            <article key={alert.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-slate-900">{alert.title}</h3>
                <div className="flex items-center gap-2">
                  <Badge tone={alert.status === "ACTIVE" ? "danger" : "default"}>
                    {alert.status}
                  </Badge>
                  <Badge tone="warning">{alert.priority}</Badge>
                </div>
              </div>
              <p className="mt-2 text-sm text-slate-700">{alert.message}</p>
            </article>
          ))}
        </div>
      </Card>
    </RoleGuard>
  );
}
