"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Database, Droplets, FileBarChart, Timer } from "lucide-react";
import { RoleGuard } from "@/components/auth/role-guard";
import { RealtimeBanner } from "@/components/dashboard/realtime-banner";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";

export default function AdminDashboardPage() {
  const [stock, setStock] = useState<any[]>([]);
  const [requestSummary, setRequestSummary] = useState<any>({
    byStatus: [],
    byPriority: []
  });
  const [expiry, setExpiry] = useState<any>({
    expiringSoonCount: 0,
    expiredCount: 0
  });
  const [alerts, setAlerts] = useState<any[]>([]);

  useEffect(() => {
    void Promise.all([
      api.reports.stockSummary(),
      api.reports.requestSummary(),
      api.reports.expirySummary(),
      api.alerts.active()
    ]).then(([stockSummary, requestStats, expiryStats, activeAlerts]) => {
      setStock(stockSummary as any[]);
      setRequestSummary(requestStats as any);
      setExpiry(expiryStats as any);
      setAlerts(activeAlerts as any[]);
    });
  }, []);

  const availableUnits = useMemo(
    () =>
      stock
        .filter((item) => item.status === "AVAILABLE")
        .reduce((sum, row) => sum + (row._sum.quantity ?? 0), 0),
    [stock]
  );

  const totalRequests = useMemo(
    () => requestSummary.byStatus.reduce((sum: number, row: any) => sum + row._count.id, 0),
    [requestSummary]
  );

  const fulfilledRequests = useMemo(() => {
    const row = requestSummary.byStatus.find((item: any) => item.status === "FULFILLED");
    return row ? row._count.id : 0;
  }, [requestSummary]);

  return (
    <RoleGuard allowed={["ADMIN"]}>
      <RealtimeBanner />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Available Units"
          value={availableUnits}
          hint="Current usable stock quantity"
          tone="crimson"
          icon={<Droplets className="h-5 w-5 text-crimson" />}
        />
        <StatCard
          label="Total Requests"
          value={totalRequests}
          hint={`${fulfilledRequests} fulfilled requests`}
          tone="blue"
          icon={<Database className="h-5 w-5 text-slate-700" />}
        />
        <StatCard
          label="Expiring Soon"
          value={expiry.expiringSoonCount ?? 0}
          hint={`${expiry.expiredCount ?? 0} already expired`}
          tone="amber"
          icon={<Timer className="h-5 w-5 text-orange-600" />}
        />
        <StatCard
          label="Active Alerts"
          value={alerts.length}
          hint="Critical notifications in system"
          tone="violet"
          icon={<AlertTriangle className="h-5 w-5 text-red-600" />}
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card title="Requests By Status" subtitle="Operational workload distribution">
          <div className="space-y-3">
            {requestSummary.byStatus.map((item: any) => (
              <div key={item.status} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-700">{item.status}</span>
                  <span className="text-slate-600">{item._count.id}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100">
                  <div
                    className="h-2 rounded-full bg-crimson"
                    style={{
                      width: `${Math.max(
                        8,
                        totalRequests > 0 ? (item._count.id / totalRequests) * 100 : 0
                      )}%`
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Emergency Feed" subtitle="Latest active alerts">
          <div className="space-y-3">
            {alerts.slice(0, 6).map((alert) => (
              <article
                key={alert.id}
                className="rounded-xl border border-red-100 bg-red-50/80 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-red-900">{alert.title}</h3>
                  <Badge tone="danger">{alert.priority}</Badge>
                </div>
                <p className="mt-1 text-sm text-red-800">{alert.message}</p>
              </article>
            ))}
            {alerts.length === 0 ? (
              <p className="text-sm text-slate-500">No active emergency alerts.</p>
            ) : null}
          </div>
        </Card>
      </section>

      <Card title="Stock Intelligence" subtitle="Grouped stock by blood type and branch">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="px-3 py-2">Blood Type</th>
                <th className="px-3 py-2">Location</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Units</th>
                <th className="px-3 py-2">Qty</th>
              </tr>
            </thead>
            <tbody>
              {stock.map((row, index) => (
                <tr key={`${row.locationId}-${index}`} className="border-b border-slate-100">
                  <td className="px-3 py-2">
                    {row.bloodGroup}
                    {row.rhFactor === "POSITIVE" ? "+" : "-"}
                  </td>
                  <td className="px-3 py-2">{row.locationId}</td>
                  <td className="px-3 py-2">
                    <Badge tone={row.status === "AVAILABLE" ? "success" : "warning"}>
                      {row.status}
                    </Badge>
                  </td>
                  <td className="px-3 py-2">{row._count.id}</td>
                  <td className="px-3 py-2">{row._sum.quantity ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </RoleGuard>
  );
}
