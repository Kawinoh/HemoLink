"use client";

import { useEffect, useState } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";

export default function AdminExpiryPage() {
  const [summary, setSummary] = useState<any>({
    expiringSoon: [],
    expired: [],
    expiringSoonCount: 0,
    expiredCount: 0
  });

  useEffect(() => {
    void api.reports.expirySummary().then((result: any) => setSummary(result));
  }, []);

  return (
    <RoleGuard allowed={["ADMIN"]}>
      <div className="grid gap-4 xl:grid-cols-2">
        <Card
          title={`Expiring Soon (${summary.expiringSoonCount ?? 0})`}
          subtitle="Units that require immediate prioritization"
        >
          <div className="space-y-2">
            {(summary.expiringSoon ?? []).map((unit: any) => (
              <div
                key={unit.id}
                className="rounded-xl border border-amber-100 bg-amber-50/80 px-3 py-2 text-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-amber-900">
                    Unit #{unit.id} {unit.bloodGroup}
                    {unit.rhFactor === "POSITIVE" ? "+" : "-"}
                  </p>
                  <Badge tone="warning">{unit.status}</Badge>
                </div>
                <p className="text-amber-800">
                  Expires {new Date(unit.expiryDate).toLocaleDateString()} |{" "}
                  {unit.location?.name ?? unit.locationId}
                </p>
              </div>
            ))}
          </div>
        </Card>

        <Card title={`Expired (${summary.expiredCount ?? 0})`} subtitle="Units blocked from allocation">
          <div className="space-y-2">
            {(summary.expired ?? []).map((unit: any) => (
              <div
                key={unit.id}
                className="rounded-xl border border-red-100 bg-red-50/80 px-3 py-2 text-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-red-900">
                    Unit #{unit.id} {unit.bloodGroup}
                    {unit.rhFactor === "POSITIVE" ? "+" : "-"}
                  </p>
                  <Badge tone="danger">{unit.status}</Badge>
                </div>
                <p className="text-red-800">
                  Expired {new Date(unit.expiryDate).toLocaleDateString()} |{" "}
                  {unit.location?.name ?? unit.locationId}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </RoleGuard>
  );
}
