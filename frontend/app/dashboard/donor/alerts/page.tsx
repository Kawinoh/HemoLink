"use client";

import { useEffect, useState } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";

export default function DonorAlertsPage() {
  const [alerts, setAlerts] = useState<any[]>([]);

  useEffect(() => {
    void api.alerts.active().then((result: any) => setAlerts(result as any[]));
  }, []);

  return (
    <RoleGuard allowed={["DONOR"]}>
      <Card title="Emergency Alerts" subtitle="Urgent blood requirement broadcasts">
        <div className="space-y-3">
          {alerts.map((alert) => (
            <article
              key={alert.id}
              className="rounded-xl border border-red-100 bg-red-50/80 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-red-900">{alert.title}</h3>
                <Badge tone="danger">{alert.priority}</Badge>
              </div>
              <p className="mt-2 text-sm text-red-800">{alert.message}</p>
            </article>
          ))}
          {alerts.length === 0 ? (
            <p className="text-sm text-slate-500">No active alerts right now.</p>
          ) : null}
        </div>
      </Card>
    </RoleGuard>
  );
}
