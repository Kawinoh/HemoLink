"use client";

import { useEffect, useState } from "react";
import { ClipboardList, Droplets, Siren, Timer } from "lucide-react";
import { RoleGuard } from "@/components/auth/role-guard";
import { RealtimeBanner } from "@/components/dashboard/realtime-banner";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";

export default function HospitalDashboardPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [availability, setAvailability] = useState<any[]>([]);

  useEffect(() => {
    void Promise.all([
      api.requests.list(),
      api.alerts.active(),
      api.bloodUnits.availability()
    ]).then(([requestData, alertData, availabilityData]) => {
      setRequests(requestData as any[]);
      setAlerts(alertData as any[]);
      setAvailability(availabilityData as any[]);
    });
  }, []);

  const pending = requests.filter((item) => item.status === "PENDING").length;
  const fulfilled = requests.filter((item) => item.status === "FULFILLED").length;
  const emergency = requests.filter((item) => item.priority === "EMERGENCY").length;

  return (
    <RoleGuard allowed={["HOSPITAL"]}>
      <RealtimeBanner />
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Pending Requests"
          value={pending}
          hint="Awaiting review or fulfillment"
          tone="amber"
          icon={<Timer className="h-5 w-5 text-orange-500" />}
        />
        <StatCard
          label="Fulfilled Requests"
          value={fulfilled}
          hint="Completed request deliveries"
          tone="mint"
          icon={<ClipboardList className="h-5 w-5 text-mint" />}
        />
        <StatCard
          label="Emergency Requests"
          value={emergency}
          hint="Marked as emergency priority"
          tone="violet"
          icon={<Siren className="h-5 w-5 text-red-600" />}
        />
        <StatCard
          label="Stock Groups"
          value={availability.length}
          hint="Available grouped stock rows"
          tone="crimson"
          icon={<Droplets className="h-5 w-5 text-crimson" />}
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card title="Recent Requests" subtitle="Track approval and fulfillment progress">
          <div className="space-y-2">
            {requests.slice(0, 8).map((request) => (
              <div
                key={request.id}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-slate-900">
                    #{request.id} {request.bloodGroup}
                    {request.rhFactor === "POSITIVE" ? "+" : "-"} x {request.quantity}
                  </p>
                  <Badge
                    tone={
                      request.status === "FULFILLED"
                        ? "success"
                        : request.status === "REJECTED"
                          ? "danger"
                          : "warning"
                    }
                  >
                    {request.status}
                  </Badge>
                </div>
                <p className="mt-1 text-slate-600">
                  {new Date(request.requestDate).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Active Alerts" subtitle="Critical blood shortage notices">
          <div className="space-y-2">
            {alerts.slice(0, 6).map((alert) => (
              <div
                key={alert.id}
                className="rounded-xl border border-red-100 bg-red-50/80 px-3 py-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-red-900">{alert.title}</p>
                  <Badge tone="danger">{alert.priority}</Badge>
                </div>
                <p className="text-sm text-red-800">{alert.message}</p>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </RoleGuard>
  );
}
