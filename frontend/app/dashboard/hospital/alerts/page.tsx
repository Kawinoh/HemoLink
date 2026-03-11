"use client";

import { useEffect, useState } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";

export default function HospitalAlertsPage() {
  const [alerts, setAlerts] = useState<any[]>([]);

  useEffect(() => {
    void api.alerts.list().then((result: any) => setAlerts(result as any[]));
  }, []);

  return (
    <RoleGuard allowed={["HOSPITAL"]}>
      <Card title="Alert Center" subtitle="System and emergency alerts from blood banks">
        <div className="space-y-3">
          {alerts.map((alert) => (
            <article key={alert.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-slate-900">{alert.title}</h3>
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
          {alerts.length === 0 ? <p className="text-sm text-slate-500">No alerts available.</p> : null}
        </div>
      </Card>
    </RoleGuard>
  );
}
