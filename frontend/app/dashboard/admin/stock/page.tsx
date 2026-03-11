"use client";

import { useEffect, useState } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";

export default function AdminStockPage() {
  const [units, setUnits] = useState<any[]>([]);

  useEffect(() => {
    void api.bloodUnits.list().then((result: any) => setUnits(result as any[]));
  }, []);

  const toneForStatus = (status: string) => {
    if (status === "AVAILABLE") return "success";
    if (status === "EXPIRED" || status === "DISCARDED") return "danger";
    if (status === "ISSUED") return "info";
    return "warning";
  };

  return (
    <RoleGuard allowed={["ADMIN"]}>
      <Card title="Blood Stock Management" subtitle="Detailed inventory by unit and location">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="px-3 py-2">Unit ID</th>
                <th className="px-3 py-2">Type</th>
                <th className="px-3 py-2">Qty</th>
                <th className="px-3 py-2">Location</th>
                <th className="px-3 py-2">Collection</th>
                <th className="px-3 py-2">Expiry</th>
                <th className="px-3 py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {units.map((unit) => (
                <tr key={unit.id} className="border-b border-slate-100">
                  <td className="px-3 py-2">#{unit.id}</td>
                  <td className="px-3 py-2">
                    {unit.bloodGroup}
                    {unit.rhFactor === "POSITIVE" ? "+" : "-"}
                  </td>
                  <td className="px-3 py-2">{unit.quantity}</td>
                  <td className="px-3 py-2">{unit.location?.name ?? unit.locationId}</td>
                  <td className="px-3 py-2">
                    {new Date(unit.collectionDate).toLocaleDateString()}
                  </td>
                  <td className="px-3 py-2">{new Date(unit.expiryDate).toLocaleDateString()}</td>
                  <td className="px-3 py-2">
                    <Badge tone={toneForStatus(unit.status)}>{unit.status}</Badge>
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
