"use client";

import { useEffect, useState } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/api";

export default function AdminReportsPage() {
  const [stock, setStock] = useState<any[]>([]);
  const [requests, setRequests] = useState<any>({ byStatus: [], byPriority: [] });
  const [donations, setDonations] = useState<any>({ totalDonations: 0, records: [] });

  useEffect(() => {
    void Promise.all([
      api.reports.stockSummary(),
      api.reports.requestSummary(),
      api.reports.donationSummary()
    ]).then(([stockData, requestData, donationData]) => {
      setStock(stockData as any[]);
      setRequests(requestData as any);
      setDonations(donationData as any);
    });
  }, []);

  return (
    <RoleGuard allowed={["ADMIN"]}>
      <div className="grid gap-4 xl:grid-cols-3">
        <Card title="Stock Summary">
          <p className="mb-3 text-sm text-slate-600">Grouped by type, Rh factor, location and status.</p>
          <div className="space-y-2 text-sm">
            {stock.slice(0, 10).map((row, index) => (
              <div key={index} className="rounded-lg bg-slate-100 px-3 py-2">
                {row.bloodGroup}
                {row.rhFactor === "POSITIVE" ? "+" : "-"} | L{row.locationId} | {row.status} |{" "}
                Qty {row._sum.quantity ?? 0}
              </div>
            ))}
          </div>
        </Card>

        <Card title="Request Summary">
          <p className="mb-3 text-sm text-slate-600">By status and priority buckets.</p>
          <div className="space-y-2 text-sm">
            {requests.byStatus.map((item: any) => (
              <div key={item.status} className="rounded-lg bg-slate-100 px-3 py-2">
                {item.status}: {item._count.id}
              </div>
            ))}
            {requests.byPriority.map((item: any) => (
              <div key={item.priority} className="rounded-lg bg-red-50 px-3 py-2 text-red-800">
                {item.priority}: {item._count.id}
              </div>
            ))}
          </div>
        </Card>

        <Card title="Donation Summary">
          <p className="text-4xl font-black text-slate-900">{donations.totalDonations ?? 0}</p>
          <p className="mb-3 text-sm text-slate-600">Total donations in selected reporting window.</p>
          <div className="space-y-2 text-sm">
            {(donations.records ?? []).slice(0, 8).map((entry: any) => (
              <div key={entry.id} className="rounded-lg bg-emerald-50 px-3 py-2 text-emerald-800">
                {new Date(entry.donationDate).toLocaleDateString()} |{" "}
                {entry.donor?.user?.fullName ?? "Donor"}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </RoleGuard>
  );
}
