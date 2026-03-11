"use client";

import { useEffect, useState } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

export default function HospitalSearchPage() {
  const [bloodGroup, setBloodGroup] = useState("O");
  const [rhFactor, setRhFactor] = useState("POSITIVE");
  const [locationId, setLocationId] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [donors, setDonors] = useState<any[]>([]);

  const runSearch = async () => {
    const params = new URLSearchParams();
    if (bloodGroup) params.set("bloodGroup", bloodGroup);
    if (rhFactor) params.set("rhFactor", rhFactor);
    if (locationId) params.set("locationId", locationId);
    const query = params.toString() ? `?${params.toString()}` : "";
    const [stockResponse, donorResponse] = await Promise.all([
      api.bloodUnits.availability(query),
      api.donors.list(query),
    ]);
    setResults(stockResponse as any[]);
    setDonors(donorResponse as any[]);
  };

  useEffect(() => {
    void runSearch();
  }, []);

  return (
    <RoleGuard allowed={["HOSPITAL"]}>
      <Card
        title="Search Blood Availability"
        subtitle="Filter by group, Rh factor, and location"
      >
        <div className="grid gap-3 md:grid-cols-4">
          <select
            className="rounded-xl border border-slate-300 px-4 py-2.5"
            value={bloodGroup}
            onChange={(e) => setBloodGroup(e.target.value)}
          >
            <option value="A">A</option>
            <option value="B">B</option>
            <option value="AB">AB</option>
            <option value="O">O</option>
          </select>

          <select
            className="rounded-xl border border-slate-300 px-4 py-2.5"
            value={rhFactor}
            onChange={(e) => setRhFactor(e.target.value)}
          >
            <option value="POSITIVE">Positive</option>
            <option value="NEGATIVE">Negative</option>
          </select>

          <input
            className="rounded-xl border border-slate-300 px-4 py-2.5"
            value={locationId}
            onChange={(e) => setLocationId(e.target.value)}
            placeholder="Location ID (optional)"
          />

          <Button onClick={() => void runSearch()}>Search</Button>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="px-3 py-2">Blood Type</th>
                <th className="px-3 py-2">Location</th>
                <th className="px-3 py-2">Units</th>
                <th className="px-3 py-2">Total Qty</th>
              </tr>
            </thead>
            <tbody>
              {results.map((row, index) => (
                <tr key={`${row.locationId}-${index}`} className="border-b border-slate-100">
                  <td className="px-3 py-2">
                    {row.bloodGroup}
                    {row.rhFactor === "POSITIVE" ? "+" : "-"}
                  </td>
                  <td className="px-3 py-2">{row.locationId}</td>
                  <td className="px-3 py-2">{row._count.id}</td>
                  <td className="px-3 py-2">{row._sum.quantity ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {results.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No matching stock found.</p>
          ) : null}
        </div>

        <div className="mt-8 border-t border-slate-200 pt-6">
          <h3 className="text-lg font-bold text-slate-900">Matching Donor Profiles</h3>
          <p className="mt-1 text-sm text-slate-600">
            Donor profile updates are reflected here in real time after refresh/search.
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="px-3 py-2">Donor</th>
                  <th className="px-3 py-2">Blood Type</th>
                  <th className="px-3 py-2">Eligibility</th>
                  <th className="px-3 py-2">Location</th>
                  <th className="px-3 py-2">Phone</th>
                </tr>
              </thead>
              <tbody>
                {donors.map((row) => (
                  <tr key={row.id} className="border-b border-slate-100">
                    <td className="px-3 py-2 font-medium text-slate-800">
                      {row.user?.fullName ?? "Unknown"}
                    </td>
                    <td className="px-3 py-2">
                      {row.bloodGroup}
                      {row.rhFactor === "POSITIVE" ? "+" : "-"}
                    </td>
                    <td className="px-3 py-2">{row.eligibilityStatus}</td>
                    <td className="px-3 py-2">
                      {row.location?.name ?? row.locationId ?? "--"}
                    </td>
                    <td className="px-3 py-2">{row.user?.phone ?? "--"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {donors.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                No matching donor profiles found.
              </p>
            ) : null}
          </div>
        </div>
      </Card>
    </RoleGuard>
  );
}
