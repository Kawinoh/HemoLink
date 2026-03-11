"use client";

import { useEffect, useState } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";

export default function DonorHistoryPage() {
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    void api.donors.myHistory().then((result: any) => setHistory(result as any[]));
  }, []);

  return (
    <RoleGuard allowed={["DONOR"]}>
      <Card title="Donation History" subtitle="Chronological record of all donations">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="px-3 py-2">Donation Date</th>
                <th className="px-3 py-2">Blood Unit</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Expiry Date</th>
              </tr>
            </thead>
            <tbody>
              {history.map((record) => (
                <tr key={record.id} className="border-b border-slate-100">
                  <td className="px-3 py-2">{new Date(record.donationDate).toLocaleDateString()}</td>
                  <td className="px-3 py-2">#{record.bloodUnit?.id}</td>
                  <td className="px-3 py-2">
                    <Badge tone="info">{record.bloodUnit?.status ?? "UNKNOWN"}</Badge>
                  </td>
                  <td className="px-3 py-2">
                    {record.bloodUnit?.expiryDate
                      ? new Date(record.bloodUnit.expiryDate).toLocaleDateString()
                      : "--"}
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
