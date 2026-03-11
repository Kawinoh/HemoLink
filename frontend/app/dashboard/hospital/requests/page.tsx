"use client";

import { FormEvent, useEffect, useState } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";

const initialForm = {
  bloodGroup: "O",
  rhFactor: "POSITIVE",
  quantity: 1,
  priority: "NORMAL",
  emergency: false,
  locationId: 1,
  notes: ""
};

export default function HospitalRequestsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState<string | null>(null);

  const loadRequests = async () => {
    const response = await api.requests.list();
    setRequests(response as any[]);
  };

  useEffect(() => {
    void loadRequests();
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);
    try {
      await api.requests.create(form);
      setMessage("Request submitted.");
      setForm(initialForm);
      await loadRequests();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not submit request");
    }
  };

  return (
    <RoleGuard allowed={["HOSPITAL"]}>
      <Card title="Create Blood Request" subtitle="Submit normal or emergency blood demand">
        <form className="grid gap-3 md:grid-cols-3" onSubmit={submit}>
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
            value={form.rhFactor}
            onChange={(e) => setForm((prev) => ({ ...prev, rhFactor: e.target.value }))}
          >
            <option value="POSITIVE">Positive</option>
            <option value="NEGATIVE">Negative</option>
          </select>

          <input
            className="rounded-xl border border-slate-300 px-4 py-2.5"
            type="number"
            min={1}
            value={form.quantity}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, quantity: Number(e.target.value) }))
            }
            placeholder="Units"
          />

          <select
            className="rounded-xl border border-slate-300 px-4 py-2.5"
            value={form.priority}
            onChange={(e) => setForm((prev) => ({ ...prev, priority: e.target.value }))}
          >
            <option value="NORMAL">Normal</option>
            <option value="HIGH">High</option>
            <option value="EMERGENCY">Emergency</option>
          </select>

          <input
            className="rounded-xl border border-slate-300 px-4 py-2.5"
            type="number"
            min={1}
            value={form.locationId}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, locationId: Number(e.target.value) }))
            }
            placeholder="Location ID"
          />

          <label className="flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5">
            <input
              type="checkbox"
              checked={form.emergency}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, emergency: e.target.checked }))
              }
            />
            <span className="text-sm font-medium text-slate-700">Emergency</span>
          </label>

          <textarea
            className="md:col-span-2 rounded-xl border border-slate-300 px-4 py-2.5"
            value={form.notes}
            onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
            placeholder="Clinical context / notes"
          />

          <Button type="submit">Submit Request</Button>
        </form>
        {message ? (
          <p className="mt-3 rounded-xl bg-slate-100 px-3 py-2 text-sm text-slate-700">
            {message}
          </p>
        ) : null}
      </Card>

      <Card title="Request History" subtitle="Monitor workflow status">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="px-3 py-2">ID</th>
                <th className="px-3 py-2">Type</th>
                <th className="px-3 py-2">Qty</th>
                <th className="px-3 py-2">Priority</th>
                <th className="px-3 py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => (
                <tr key={request.id} className="border-b border-slate-100">
                  <td className="px-3 py-2">#{request.id}</td>
                  <td className="px-3 py-2">
                    {request.bloodGroup}
                    {request.rhFactor === "POSITIVE" ? "+" : "-"}
                  </td>
                  <td className="px-3 py-2">{request.quantity}</td>
                  <td className="px-3 py-2">
                    <Badge tone={request.priority === "EMERGENCY" ? "danger" : "warning"}>
                      {request.priority}
                    </Badge>
                  </td>
                  <td className="px-3 py-2">
                    <Badge
                      tone={
                        request.status === "FULFILLED"
                          ? "success"
                          : request.status === "REJECTED"
                            ? "danger"
                            : "info"
                      }
                    >
                      {request.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </RoleGuard>
  );
}
