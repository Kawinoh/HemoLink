"use client";

import { useEffect, useState } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";

export default function AdminDonorsPage() {
  const [donors, setDonors] = useState<any[]>([]);

  useEffect(() => {
    void api.donors.list().then((result: any) => setDonors(result as any[]));
  }, []);

  return (
    <RoleGuard allowed={["ADMIN"]}>
      <Card title="Donor Management" subtitle="Searchable donor registry and eligibility status">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Blood Type</th>
                <th className="px-3 py-2">Location</th>
                <th className="px-3 py-2">Eligibility</th>
                <th className="px-3 py-2">Last Donation</th>
              </tr>
            </thead>
            <tbody>
              {donors.map((donor) => (
                <tr key={donor.id} className="border-b border-slate-100">
                  <td className="px-3 py-2 font-semibold text-slate-900">
                    {donor.user?.fullName ?? "Unknown"}
                  </td>
                  <td className="px-3 py-2">
                    {donor.bloodGroup}
                    {donor.rhFactor === "POSITIVE" ? "+" : "-"}
                  </td>
                  <td className="px-3 py-2">{donor.location?.name ?? "N/A"}</td>
                  <td className="px-3 py-2">
                    <Badge
                      tone={
                        donor.eligibilityStatus === "ELIGIBLE" ? "success" : "warning"
                      }
                    >
                      {donor.eligibilityStatus}
                    </Badge>
                  </td>
                  <td className="px-3 py-2">
                    {donor.lastDonationDate
                      ? new Date(donor.lastDonationDate).toLocaleDateString()
                      : "Never"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {donors.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No donors found.</p>
          ) : null}
        </div>
      </Card>
    </RoleGuard>
  );
}
