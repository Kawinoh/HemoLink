"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Droplets, Siren, UserRoundCheck } from "lucide-react";
import { RoleGuard } from "@/components/auth/role-guard";
import { RealtimeBanner } from "@/components/dashboard/realtime-banner";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";

export default function DonorDashboardPage() {
  const [profile, setProfile] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);

  useEffect(() => {
    void Promise.all([
      api.donors.myProfile(),
      api.donors.myHistory(),
      api.alerts.active()
    ])
      .then(([donorProfile, donorHistory, activeAlerts]) => {
        setProfile(donorProfile);
        setHistory(donorHistory as any[]);
        setAlerts(activeAlerts as any[]);
      })
      .catch(() => {
        setProfile(null);
      });
  }, []);

  const latestDonation = useMemo(() => {
    if (history.length === 0) return "No records";
    return new Date(history[0].donationDate).toLocaleDateString();
  }, [history]);

  return (
    <RoleGuard allowed={["DONOR"]}>
      <RealtimeBanner />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Blood Group"
          value={profile ? `${profile.bloodGroup}${profile.rhFactor === "POSITIVE" ? "+" : "-"}` : "--"}
          hint="Registered donor type"
          tone="crimson"
          icon={<Droplets className="h-5 w-5 text-crimson" />}
        />
        <StatCard
          label="Eligibility"
          value={profile?.computedEligibility?.status ?? "--"}
          hint={
            profile?.computedEligibility?.nextEligibleDate
              ? `Next date: ${new Date(profile.computedEligibility.nextEligibleDate).toLocaleDateString()}`
              : "Eligible to donate"
          }
          tone="mint"
          icon={<UserRoundCheck className="h-5 w-5 text-mint" />}
        />
        <StatCard
          label="Donations"
          value={history.length}
          hint="Total recorded donations"
          tone="blue"
          icon={<CalendarDays className="h-5 w-5 text-slate-700" />}
        />
        <StatCard
          label="Active Alerts"
          value={alerts.length}
          hint="Urgent notices from blood banks"
          tone="amber"
          icon={<Siren className="h-5 w-5 text-orange-600" />}
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card title="Donation Timeline" subtitle={`Latest donation: ${latestDonation}`}>
          <div className="space-y-3">
            {history.slice(0, 5).map((entry) => (
              <div
                key={entry.id}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
              >
                <p className="font-semibold text-slate-900">
                  {new Date(entry.donationDate).toLocaleDateString()}
                </p>
                <p>
                  Unit #{entry.bloodUnit?.id} | Qty {entry.bloodUnit?.quantity}
                </p>
              </div>
            ))}
            {history.length === 0 ? <p className="text-sm text-slate-500">No donation records yet.</p> : null}
          </div>
        </Card>

        <Card title="Emergency Alerts" subtitle="Live messages relevant to donors">
          <div className="space-y-3">
            {alerts.slice(0, 6).map((alert) => (
              <div
                key={alert.id}
                className="rounded-xl border border-red-100 bg-red-50/70 px-3 py-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-red-900">{alert.title}</p>
                  <Badge tone="danger">{alert.priority}</Badge>
                </div>
                <p className="mt-1 text-sm text-red-800">{alert.message}</p>
              </div>
            ))}
            {alerts.length === 0 ? <p className="text-sm text-slate-500">No active alerts.</p> : null}
          </div>
        </Card>
      </section>
    </RoleGuard>
  );
}
